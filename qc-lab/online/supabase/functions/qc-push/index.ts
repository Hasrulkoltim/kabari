// myQC push server: mengirim notifikasi Web Push ke HP anggota laboratorium.
// type "key"      -> kunci publik VAPID (anggota yang login)
// type "run"      -> kabar run ditolak/peringatan ke anggota lain di RS yang sama (body.org)
// type "test"     -> notifikasi uji ke perangkat pemanggil sendiri
// type "reminder" -> pengingat harian dari pg_cron (header x-cron-key)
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
  appServer = await webpush.ApplicationServer.new({ contactInformation: "https://qc.kabari.online", vapidKeys });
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST saja" }, 405);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* kosong */ }

  if (body.type === "reminder") {
    const key = (await db.rpc("qc_cfg_get", { key: "cron" })).data;
    if (!key || req.headers.get("x-cron-key") !== key) return json({ error: "tidak diizinkan" }, 401);
    const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // WITA
    const { data: orgs } = await db.from("qc_orgs").select("id,name");
    const out: Record<string, unknown> = {};
    for (const o of orgs ?? []) {
      const { data: ps } = await db.from("qc_params").select("id,data").eq("org_id", o.id);
      const { data: rs } = await db.from("qc_results").select("pid").eq("org_id", o.id).eq("date", today);
      const done = new Set((rs ?? []).map((r) => r.pid));
      const miss = (ps ?? []).filter((p) => !done.has(p.id)).map((p) => p.data?.name ?? "Parameter");
      if (!ps?.length || !miss.length) { out[o.id] = { sent: 0, reason: "semua sudah diinput" }; continue; }
      const title = miss.length === ps.length ? "myQC · QC hari ini belum diinput" : `myQC · ${miss.length} parameter belum diinput`;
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
  if (!myOrgs.size) return json({ error: "bukan anggota" }, 403);

  if (body.type === "key") { await server(); return json({ key: publicKey }); }

  if (body.type === "test") {
    const { data } = await db.from("qc_push_subs").select("endpoint,email,sub").eq("email", email);
    return json(await send(data ?? [], { title: "myQC", body: "Notifikasi HP berfungsi. Anda akan diberi tahu walau aplikasi ditutup.", tag: "qc-test", go: "beranda" }));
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
  return json({ error: "type tidak dikenal" }, 400);
});
