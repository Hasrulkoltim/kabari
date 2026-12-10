// onlab push server: mengirim notifikasi Web Push ke HP anggota laboratorium.
// type "key"      -> kunci publik VAPID (anggota yang login)
// type "run"      -> kabar run ditolak/peringatan ke anggota lain di RS yang sama (body.org)
// type "test"     -> notifikasi uji ke perangkat pemanggil sendiri
// type "pay"      -> kabar bukti pembayaran baru ke super admin (admin RS yang login)
// type "neworg"   -> kabar rumah sakit baru mendaftar mandiri ke super admin (admin RS baru)
// type "paydone"  -> kabar pembayaran dikonfirmasi/ditolak ke admin RS (super admin)
// type "reminder" -> pengingat harian dari pg_cron (header x-cron-key): QC belum diinput + langganan hampir habis
import { createClient } from "npm:@supabase/supabase-js@2";
import * as webpush from "jsr:@negrel/webpush@0.5.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

let appServer: webpush.ApplicationServer | null = null;
let publicKey = "";
async function server() {
  if (appServer) return appServer;
  let raw = (await db.rpc("qc_cfg_get", { key: "vapid" })).data as string | null;
  if (!raw) {
    const keys = await webpush.generateVapidKeys({ extractable: true });
    const exp = JSON.stringify(await webpush.exportVapidKeys(keys));
    raw = (await db.rpc("qc_cfg_init", { key: "vapid", val: exp })).data as string;
  }
  const vapidKeys = await webpush.importVapidKeys(JSON.parse(raw), { extractable: false });
  publicKey = await webpush.exportApplicationServerKey(vapidKeys);
  appServer = await webpush.ApplicationServer.new({ contactInformation: "https://onlab.id", vapidKeys });
  return appServer;
}

type Msg = { title: string; body: string; tag: string; go: string };
const clip = (s: unknown, n: number) => String(s ?? "").slice(0, n);

async function send(subs: { endpoint: string; sub: webpush.PushSubscription }[], msg: Msg) {
  const as = await server();
  let ok = 0, gone = 0;
  await Promise.all(subs.map(async (s) => {
    try {
      await as.subscribe(s.sub).pushTextMessage(JSON.stringify(msg), {
        ttl: 12 * 3600, urgency: webpush.Urgency.High, topic: msg.tag.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32),
      });
      ok++;
      await db.from("qc_push_subs").update({ last_ok: new Date().toISOString() }).eq("endpoint", s.endpoint);
    } catch (e) {
      const st = e instanceof webpush.PushMessageError ? e.response.status : 0;
      if (st === 404 || st === 410) { gone++; await db.from("qc_push_subs").delete().eq("endpoint", s.endpoint); }
      else console.error("push gagal", st, String(e));
    }
  }));
  return { ok, gone };
}

// Langganan milik anggota rumah sakit tersebut yang masih terdaftar
async function memberSubs(org: string, exclude?: string) {
  const { data: mem } = await db.from("qc_members").select("email").eq("org_id", org);
  const ok = new Set((mem ?? []).map((m) => m.email));
  const { data } = await db.from("qc_push_subs").select("endpoint,email,sub");
  return (data ?? []).filter((s) => ok.has(s.email) && s.email !== exclude);
}

async function emailSubs(emails: string[]) {
  if (!emails.length) return [];
  const { data } = await db.from("qc_push_subs").select("endpoint,email,sub").in("email", emails);
  return data ?? [];
}
async function adminEmails(org: string) {
  const { data } = await db.from("qc_members").select("email").eq("org_id", org).eq("role", "admin");
  return (data ?? []).map((m) => m.email);
}
const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
const tgl = (t: string | number) => new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST saja" }, 405);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* kosong */ }

  if (body.type === "reminder") {
    const key = (await db.rpc("qc_cfg_get", { key: "cron" })).data;
    if (!key || req.headers.get("x-cron-key") !== key) return json({ error: "tidak diizinkan" }, 401);
    const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // WITA
    const { data: orgs } = await db.from("qc_orgs").select("id,name,paid_until,plan");
    const out: Record<string, unknown> = {};
    for (const o of orgs ?? []) {
      const left = Math.ceil((Date.parse(o.paid_until) - Date.now()) / 864e5);
      if ([7, 3, 1, 0, -3].includes(left)) {
        const what = o.plan === "paid" ? "Langganan" : "Masa uji coba gratis";
        const body = left > 0 ? `${what} ${o.name} berakhir dalam ${left} hari (${tgl(o.paid_until)}). Perpanjang di menu Langganan, lebih hemat dengan paket 3, 6, atau 12 bulan.`
          : left === 0 ? `${what} ${o.name} berakhir hari ini. Masa tenggang 3 hari, setelah itu input QC dikunci.`
          : `Langganan ${o.name} sudah berakhir. Data hanya bisa dilihat sampai langganan diperpanjang.`;
        await send(await emailSubs(await adminEmails(o.id)), { title: "onlab · Langganan", body, tag: "qc-sub-" + o.id, go: "langganan" });
      }
      if (left < -3) { out[o.id] = { sent: 0, reason: "langganan berakhir" }; continue; }
      const { data: ps } = await db.from("qc_params").select("id,data").eq("org_id", o.id);
      const { data: rs } = await db.from("qc_results").select("pid").eq("org_id", o.id).eq("date", today);
      const done = new Set((rs ?? []).map((r) => r.pid));
      const miss = (ps ?? []).filter((p) => !done.has(p.id)).map((p) => p.data?.name ?? "Parameter");
      if (!ps?.length || !miss.length) { out[o.id] = { sent: 0, reason: "semua sudah diinput" }; continue; }
      const title = miss.length === ps.length ? "onlab · QC hari ini belum diinput" : `onlab · ${miss.length} parameter belum diinput`;
      out[o.id] = await send(await memberSubs(o.id), { title, body: `${o.name}: ${miss.join(", ")}`, tag: "qc-rem-" + o.id, go: "input" });
    }
    return json(out);
  }

  // Selain cron: wajib login dan terdaftar sebagai anggota
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: u } = await db.auth.getUser(token);
  const email = u?.user?.email?.toLowerCase();
  if (!email) return json({ error: "belum login" }, 401);
  const { data: ms } = await db.from("qc_members").select("org_id").eq("email", email);
  const myOrgs = new Set((ms ?? []).map((m) => m.org_id));
  if (!myOrgs.size && body.type !== "paydone") return json({ error: "bukan anggota" }, 403);

  if (body.type === "key") { await server(); return json({ key: publicKey }); }

  if (body.type === "test") {
    const { data } = await db.from("qc_push_subs").select("endpoint,email,sub").eq("email", email);
    return json(await send(data ?? [], { title: "onlab", body: "Notifikasi HP berfungsi. Anda akan diberi tahu walau aplikasi ditutup.", tag: "qc-test", go: "beranda" }));
  }

  if (body.type === "run") {
    const items = (Array.isArray(body.items) ? body.items : []).slice(0, 10) as Record<string, unknown>[];
    if (!items.length) return json({ sent: 0 });
    const org = String(body.org ?? "");
    if (!myOrgs.has(org)) return json({ error: "bukan anggota rumah sakit ini" }, 403);
    const { data: o } = await db.from("qc_orgs").select("name").eq("id", org).maybeSingle();
    const subs = await memberSubs(org, email);
    if (!subs.length) return json({ ok: 0, gone: 0 });
    let ok = 0, gone = 0;
    for (const it of items) {
      const r = await send(subs, {
        title: clip(it.title, 120), body: (o?.name ? o.name + " · " : "") + clip(it.body, 200), tag: clip(it.tag, 60) || "qc-run",
        go: it.go === "grafik" ? "grafik" : "evaluasi",
      });
      ok += r.ok; gone += r.gone;
    }
    return json({ ok, gone });
  }
  if (body.type === "pay") {
    const org = String(body.org ?? "");
    if (!myOrgs.has(org)) return json({ error: "bukan anggota rumah sakit ini" }, 403);
    const { data: p } = await db.from("qc_payments").select("months,amount,method").eq("org_id", org).eq("status", "pending")
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!p) return json({ sent: 0 });
    const { data: o } = await db.from("qc_orgs").select("name").eq("id", org).maybeSingle();
    const { data: sup } = await db.from("qc_superadmins").select("email");
    return json(await send(await emailSubs((sup ?? []).map((s) => s.email)), {
      title: "onlab · Pembayaran baru", body: `${o?.name ?? org}: ${p.months} bulan · ${rp(p.amount)} via ${String(p.method).toUpperCase()}. Periksa bukti di Data & laporan.`,
      tag: "qc-pay-" + org, go: "data",
    }));
  }

  if (body.type === "neworg") {
    const org = String(body.org ?? "");
    if (!myOrgs.has(org)) return json({ error: "bukan anggota rumah sakit ini" }, 403);
    const { data: o } = await db.from("qc_orgs").select("name,city,contact_wa,created_by,created_at,source").eq("id", org).maybeSingle();
    // hanya pendaftar RS mandiri, dalam 1 jam setelah mendaftar (mencegah kirim ulang berulang)
    if (!o || o.source !== "self" || o.created_by !== email || Date.now() - Date.parse(o.created_at) > 3600e3) return json({ sent: 0 });
    const { data: sup } = await db.from("qc_superadmins").select("email");
    return json(await send(await emailSubs((sup ?? []).map((s) => s.email)), {
      title: "onlab · Rumah sakit baru", body: `${o.name}${o.city ? " (" + o.city + ")" : ""} mendaftar. Admin: ${email}${o.contact_wa ? " · WA " + o.contact_wa : ""}.`,
      tag: "qc-neworg-" + org, go: "data",
    }));
  }

  if (body.type === "paydone") {
    const { data: sup } = await db.from("qc_superadmins").select("email").eq("email", email).maybeSingle();
    if (!sup) return json({ error: "hanya super admin" }, 403);
    const org = String(body.org ?? "");
    const { data: o } = await db.from("qc_orgs").select("name,paid_until").eq("id", org).maybeSingle();
    if (!o) return json({ error: "RS tidak ditemukan" }, 404);
    const msg = body.ok ? `Pembayaran dikonfirmasi. Langganan ${o.name} aktif sampai ${tgl(o.paid_until)}. Terima kasih.`
      : `Pembayaran ${o.name} ditolak${body.why ? ": " + clip(body.why, 140) : ""}. Silakan kirim ulang bukti di menu Langganan.`;
    return json(await send(await emailSubs(await adminEmails(org)), { title: "onlab · Langganan", body: msg, tag: "qc-sub-" + org, go: "langganan" }));
  }
  return json({ error: "type tidak dikenal" }, 400);
});
