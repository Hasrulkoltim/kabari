import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

declare module 'express-serve-static-core' {
  interface Request {
    user?: any;
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = "super-secret-key-for-demo"; // Do not use in production

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- MOCK DATABASE ---
let users = [
  { id: 1, name: "Admin Utama", email: "admin@kabari.online", password: "password", role: "Admin" },
  { id: 2, name: "Reza Editor", email: "editor@kabari.online", password: "password", role: "Editor" },
  { id: 3, name: "Budi Penulis", email: "budi@kabari.online", password: "password", role: "Contributor" },
  { id: 4, name: "Siti Pembaca", email: "siti@kabari.online", password: "password", role: "Reader" }
];

let categories = [
  { id: 1, name: "Nasional", slug: "nasional" },
  { id: 2, name: "Daerah", slug: "daerah" },
  { id: 3, name: "Olahraga", slug: "olahraga" },
  { id: 4, name: "Teknologi", slug: "teknologi" },
  { id: 5, name: "Ekonomi", slug: "ekonomi" },
  { id: 6, name: "Politik", slug: "politik" },
  { id: 7, name: "Hukum", slug: "hukum" },
];

let articles = [
  {
    id: 1, author_id: 3, category_id: 6, 
    title: "Sengketa Pilpres, MK Putuskan Sidang Putusan Digelar Pekan Depan", 
    slug: "sengketa-pilpres-mk-putuskan",
    content: "Mahkamah Konstitusi (MK) akan segera menggelar sidang pembacaan putusan sengketa Pemilihan Presiden (Pilpres) 2024 pada pekan depan. Seluruh mata tertuju pada keputusan akhir ini.",
    thumbnail: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&q=80&w=800",
    tags: ["MK", "Pilpres", "Politik"],
    status: "published", published_at: new Date(Date.now() - 3600000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 2, author_id: 3, category_id: 5, 
    title: "Rupiah Menguat terhadap Dolar AS Usai Intervensi Bank Indonesia", 
    slug: "rupiah-menguat-dolar-as",
    content: "Nilai tukar rupiah terhadap dolar AS terpantau perlahan menguat setelah sempat menyentuh level kritis. Hal ini didorong oleh intervensi yang dilakukan Bank Indonesia di pasar.",
    thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=800",
    tags: ["Rupiah", "Keuangan", "Bisnis"],
    status: "published", published_at: new Date(Date.now() - 7200000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 3, author_id: 3, category_id: 3, 
    title: "Sejarah Tercipta! Timnas U-23 Lolos Semifinal Piala Asia", 
    slug: "timnas-lolos-semifinal",
    content: "Timnas Indonesia U-23 mencetak sejarah baru lolos ke semifinal Piala Asia setelah secara dramatis menekuk perlawanan tim kuat Korea Selatan.",
    thumbnail: "https://images.unsplash.com/photo-1518605368461-1ee7c688d49a?auto=format&fit=crop&q=80&w=800",
    tags: ["Timnas", "Sepakbola", "Piala Asia U-23"],
    status: "published", published_at: new Date(Date.now() - 10800000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 4, author_id: 3, category_id: 4, 
    title: "Kementerian Kominfo Blokir Ratusan Ribu Situs Judi Online", 
    slug: "kominfo-blokir-situs-judi-online",
    content: "Langkah tegas membasmi perjudian online terus digencarkan. Kementerian Komunikasi dan Informatika telah memblokir ratusan ribu situs demi melindungi masyarakat.",
    thumbnail: "https://images.unsplash.com/photo-1531297180-112d2c174611?auto=format&fit=crop&q=80&w=800",
    tags: ["Kominfo", "Judi Online", "Internet"],
    status: "published", published_at: new Date(Date.now() - 14400000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 5, author_id: 3, category_id: 7, 
    title: "Berkas Perkara Kasus Korupsi Timah Dilimpahkan ke Kejaksaan", 
    slug: "korupsi-timah-kejaksaan",
    content: "Penyidik Kejaksaan Agung secara resmi telah melimpahkan berkas perkara korupsi tata niaga komoditas timah. Tersangka segera menjalani persidangan.",
    thumbnail: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=800",
    tags: ["Korupsi", "Kejaksaan", "Tambang"],
    status: "published", published_at: new Date(Date.now() - 18000000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 6, author_id: 3, category_id: 1, 
    title: "Puncak El-Nino: Kekeringan Ancam Jutaan Hektare Lahan Pertanian", 
    slug: "elnino-ancam-pertanian",
    content: "Kemarau panjang yang disebabkan oleh fenomena El-Nino kini telah mengeringkan sawah-sawah warga. Pemerintah siapkan cadangan air.",
    thumbnail: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800",
    tags: ["Kemarau", "Cuaca", "Pertanian"],
    status: "published", published_at: new Date(Date.now() - 21600000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 7, author_id: 3, category_id: 2, 
    title: "Banjir Bandang Terjang Pemukiman Warga di Pesisir Selatan", 
    slug: "banjir-bandang-pesisir",
    content: "Bencana banjir bandang yang terjadi hari ini memutus akses lalu lintas di Kabupaten Pesisir Selatan, Sumatera Barat.",
    thumbnail: "https://images.unsplash.com/photo-1510425488109-7756f7f25e79?auto=format&fit=crop&q=80&w=800",
    tags: ["Banjir", "Sumbar", "Bencana Alam"],
    status: "published", published_at: new Date(Date.now() - 25200000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 8, author_id: 3, category_id: 5, 
    title: "Tiket Kereta Cepat Whoosh Terjual Habis Menyambut Libur Panjang", 
    slug: "tiket-whoosh-habis",
    content: "Transportasi Kereta Cepat Jakarta-Bandung (Whoosh) menjadi primadona saat arus libur tiba, dengan rekor penjualan fantastis pekan ini.",
    thumbnail: "https://images.unsplash.com/photo-1536640539151-6d7ef0cc82e6?auto=format&fit=crop&q=80&w=800",
    tags: ["Whoosh", "Kereta Cepat", "Transportasi"],
    status: "published", published_at: new Date(Date.now() - 28800000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 9, author_id: 3, category_id: 3, 
    title: "All Indonesian Final! Jonatan Christie Juara All England 2024", 
    slug: "jojo-juara-all-england",
    content: "Di nomor tunggal putra, Anthony Ginting melawan Jonatan Christie beradu dominasi. Gelar All England akhirnya disabet oleh Jojo.",
    thumbnail: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&q=80&w=800",
    tags: ["Badminton", "All England", "Jonatan Christie"],
    status: "published", published_at: new Date(Date.now() - 32400000).toISOString(), created_at: new Date().toISOString()
  },
  {
    id: 10, author_id: 3, category_id: 6, 
    title: "KPU Resmi Tetapkan Hasil Rekapitulasi Nasional Pemilu 2024", 
    slug: "kpu-rekapitulasi-pemilu",
    content: "Komisi Pemilihan Umum telah menuntaskan sidang pleno. Prabowo-Gibran dinyatakan unggul disusul kandidat lainnya.",
    thumbnail: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&q=80&w=800",
    tags: ["KPU", "Pemilu 2024", "Nasional"],
    status: "published", published_at: new Date(Date.now() - 36000000).toISOString(), created_at: new Date().toISOString()
  }
];

let articleViews = [
  { id: 1, article_id: 1, view_date: new Date().toISOString().split('T')[0], unique_views: 1250 },
  { id: 2, article_id: 2, view_date: new Date().toISOString().split('T')[0], unique_views: 8900 }
];

let earnings = [
  { id: 1, contributor_id: 3, amount: 50000, transaction_type: "credit", status: "completed" }
];

let customPages = [
  { slug: 'tentang-kami', title: 'Tentang Kami', content: '<p class="mb-4">Kabari adalah portal berita terdepan yang menyajikan informasi aktual, tajam, dan terpercaya. Berdiri sejak tahun 2024, kami hadir memberikan sudut pandang yang berbeda untuk masyarakat Indonesia.</p><p class="mb-4">Visi kami adalah menjadi rujukan utama informasi yang mencerahkan dan memberdayakan masyarakat. Kami percaya bahwa jurnalisme yang baik dapat membawa perubahan positif.</p>' },
  { slug: 'redaksi', title: 'Susunan Redaksi', content: '<h3 class="font-bold text-xl mb-2">Pimpinan Redaksi</h3><p class="mb-4">Ahmad Suryana</p><h3 class="font-bold text-xl mb-2">Redaktur Pelaksana</h3><p class="mb-4">Budi Santoso, Citra Dewi</p><h3 class="font-bold text-xl mb-2">Editor</h3><p class="mb-4">Dedi Kurniawan, Eko Prasetyo, Fitriani</p><p class="text-sm text-slate-500 italic mt-8">Hubungi redaksi kami melalui email ke admin@kabari.online</p>' },
  { slug: 'pedoman-media-siber', title: 'Pedoman Media Siber', content: '<p class="mb-4">Kemerdekaan berpendapat, kemerdekaan berekspresi, dan kemerdekaan pers adalah hak asasi manusia yang dilindungi Pancasila, Undang-Undang Dasar 1945, dan Deklarasi Universal Hak Asasi Manusia PBB.</p><p class="mb-4">Keberadaan media siber di Indonesia juga merupakan bagian dari kemerdekaan berpendapat, kemerdekaan berekspresi, dan kemerdekaan pers.</p><p class="mb-4">Media siber memiliki karakter khusus sehingga memerlukan pedoman agar pengelolaannya dapat dilaksanakan secara profesional, memenuhi fungsi, hak, dan kewajibannya sesuai Undang-Undang Nomor 40 Tahun 1999 tentang Pers dan Kode Etik Jurnalistik.</p>' },
  { slug: 'kode-etik', title: 'Kode Etik Jurnalistik', content: '<p class="mb-4">Wartawan Indonesia bersikap independen, menghasilkan berita yang akurat, berimbang, dan tidak beritikad buruk.</p><p class="mb-4">Wartawan Indonesia menempuh cara-cara yang profesional dalam melaksanakan tugas jurnalistik.</p><p class="mb-4">Wartawan Indonesia selalu menguji informasi, memberitakan secara berimbang, tidak mencampurkan fakta dan opini yang menghakimi, serta menerapkan asas praduga tak bersalah.</p>' },
  { slug: 'kebijakan-privasi', title: 'Kebijakan Privasi', content: '<p class="mb-4">Kebijakan Privasi ini melindungi penggunaan data dan informasi penting pengguna situs Kabari. Data yang dimaksud meliputi alamat email, nomor telepon, dan data pribadi lainnya.</p><p class="mb-4">Kami tidak menjual, menyewakan, atau menukar informasi pribadi pengguna kepada pihak ketiga tanpa izin, kecuali dipersyaratkan oleh hukum.</p>' },
  { slug: 'karir', title: 'Karir', content: '<p class="mb-4">Mari bergabung bersama tim Kabari dan jadilah bagian dari perubahan jurnalisme masa depan.</p><p class="mb-4">Saat ini kami membuka kesempatan untuk posisi:</p><ul class="list-disc pl-5 mb-6"><li>Reporter (Penempatan: Jakarta)</li><li>Video Editor</li><li>Social Media Specialist</li></ul><p class="mb-4">Kirimkan CV dan portofolio Anda ke admin@kabari.online.</p>' },
  { slug: 'ketentuan-layanan', title: 'Ketentuan Layanan', content: '<p class="mb-4">Dengan mengakses dan menggunakan situs Kabari, Anda telah memahami dan setuju untuk terikat oleh semua peraturan yang berlaku di situs ini.</p><p class="mb-4">Jika Anda tidak setuju untuk terikat oleh semua peraturan yang berlaku, silahkan untuk tidak menggunakan situs ini.</p><p class="mb-4">Segala materi yang dipublikasikan di situs ini tunduk pada hak cipta yang dimiliki oleh Kabari Media Group.</p>' }
];


let siteSettings = {
  about: "Portal Berita Terdepan yang menyajikan informasi aktual, tajam, dan terpercaya. Kami hadir memberikan sudut pandang yang berbeda.",
  address: "Jl. Drs. H. Abdullah Silondae No.8,<br />Kota Kendari Kelurahan Pondambea,<br />Kec. Kadia, Kota Kendari,<br />Sulawesi Tenggara 93111",
  phone: "+62 21 555 1234",
  email: "admin@kabari.online",
  copyright: "&copy; 2026 Kabari Media Group. Hak cipta dilindungi undang-undang.",
  ads: {
    header: "",
    article: "",
    sidebar1: "",
    sidebar2: ""
  }
};

// --- HELPER ---
function sendAdminEmail(subject: string, message: string) {
  console.log(`\n================= SYSTEM NOTIFICATION =================`);
  console.log(`To: admin@kabari.online`);
  console.log(`Subject: ${subject}`);
  console.log(`Message:\n${message}`);
  console.log(`=======================================================\n`);
}

// --- AUTH MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  }
}

// --- API ENDPOINTS ---

// Auth
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Semua field harus diisi" });
  }
  if (users.some(u => u.email === email)) {
    return res.status(400).json({ error: "Email sudah terdaftar" });
  }
  
  const newUser = {
    id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
    name,
    email,
    password,
    role: "Contributor"
  };
  users.push(newUser);

  sendAdminEmail(
    "Pendaftaran Kontributor Baru", 
    `Halo Admin,\n\nTelah mendaftar kontributor baru di Kabari:\n\nNama: ${name}\nEmail: ${email}\n\nSilakan tinjau akun kontributor pada dashboard admin.\n`
  );

  const token = jwt.sign({ id: newUser.id, name: newUser.name, role: newUser.role }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: newUser.id, name: newUser.name, role: newUser.role, email: newUser.email } });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Public Articles
app.get("/api/articles", (req, res) => {
  const published = articles.filter(a => a.status === "published");
  const enriched = published.map(a => ({
    ...a,
    author: users.find(u => u.id === a.author_id)?.name,
    category: categories.find(c => c.id === a.category_id),
    views: articleViews.find(v => v.article_id === a.id)?.unique_views || 0
  })).sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  res.json(enriched);
});

app.get("/api/categories", (req, res) => {
  res.json(categories);
});

app.get("/api/articles/:slug", (req, res) => {
  const article = articles.find(a => a.slug === req.params.slug);
  if (!article) return res.status(404).json({ error: "Not found" });
  
  // Simulate view count increment
  let viewRecord = articleViews.find(v => v.article_id === article.id);
  if (viewRecord) viewRecord.unique_views += 1;
  else articleViews.push({ id: Date.now(), article_id: article.id, view_date: new Date().toISOString().split('T')[0], unique_views: 1 });

  res.json({
    ...article,
    author: users.find(u => u.id === article.author_id)?.name,
    category: categories.find(c => c.id === article.category_id),
    views: articleViews.find(v => v.article_id === article.id)?.unique_views || 0
  });
});

app.get("/api/pages/:slug", (req, res) => {
  const page = customPages.find(p => p.slug === req.params.slug);
  if (!page) return res.status(404).json({ error: "Page not found" });
  res.json(page);
});

app.get("/api/pages", (req, res) => {
  res.json(customPages);
});

app.get("/api/settings", (req, res) => {
  res.json(siteSettings);
});

app.put("/api/cms/settings", authenticateToken, requireRole(["Admin"]), (req, res) => {
  const { about, address, phone, email, copyright, ads } = req.body;
  if (about !== undefined) siteSettings.about = about;
  if (address !== undefined) siteSettings.address = address;
  if (phone !== undefined) siteSettings.phone = phone;
  if (email !== undefined) siteSettings.email = email;
  if (copyright !== undefined) siteSettings.copyright = copyright;
  if (ads !== undefined) {
    siteSettings.ads = { ...siteSettings.ads, ...ads };
  }
  res.json(siteSettings);
});

// CMS / Admin Endpoints
app.get("/api/admin/dashboard", authenticateToken, requireRole(["Admin", "Editor"]), (req, res) => {
  const totalArticles = articles.length;
  const totalViews = articleViews.reduce((acc, v) => acc + v.unique_views, 0);
  const trending = [...articles]
    .filter(a => a.status === 'published')
    .map(a => ({
      ...a,
      views: articleViews.find(v => v.article_id === a.id)?.unique_views || 0
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  const completedWithdrawals = earnings.filter(e => e.transaction_type === "withdraw" && e.status === "completed").reduce((sum, e) => sum + e.amount, 0);
  const pendingWithdrawals = earnings.filter(e => e.transaction_type === "withdraw" && e.status === "pending").reduce((sum, e) => sum + e.amount, 0);
  
  const totalArticlesPublished = articles.filter(a => a.status === 'published').length;
  const totalContributorsEarnings = (totalArticlesPublished * 10000) + (totalViews * 5);
  const unpaidObligations = totalContributorsEarnings - completedWithdrawals;

  res.json({ 
    totalArticles, 
    totalViews, 
    trending,
    finance: {
      completedWithdrawals,
      pendingWithdrawals,
      totalContributorsEarnings,
      unpaidObligations
    }
  });
});

app.get("/api/admin/users", authenticateToken, requireRole(["Admin"]), (req, res) => {
  res.json(users.map(({password, ...u}) => u));
});

app.post("/api/admin/users", authenticateToken, requireRole(["Admin"]), (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  if (users.some(u => u.email === email)) {
    return res.status(400).json({ error: "Email already exists" });
  }
  const newUser = {
    id: Date.now(),
    name,
    email,
    password,
    role
  };
  users.push(newUser);
  res.json({ id: newUser.id, name, email, role });
});

app.put("/api/admin/users/:id", authenticateToken, requireRole(["Admin"]), (req, res) => {
  const { id } = req.params;
  const { name, email, role, password } = req.body;
  const userIndex = users.findIndex(u => u.id === parseInt(id));

  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  // Prevent admin from changing their own role to non-admin here if needed,
  // but for simplicity we just proceed
  const updatedUser = { ...users[userIndex] };
  if (name) updatedUser.name = name;
  if (email) updatedUser.email = email;
  if (role) updatedUser.role = role;
  if (password) updatedUser.password = password;

  users[userIndex] = updatedUser;
  res.json({ id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, role: updatedUser.role });
});

app.delete("/api/admin/users/:id", authenticateToken, requireRole(["Admin"]), (req, res) => {
  const { id } = req.params;
  const userIndex = users.findIndex(u => u.id === parseInt(id));

  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  users.splice(userIndex, 1);
  res.json({ message: "User deleted successfully" });
});

app.get("/api/admin/withdrawals", authenticateToken, requireRole(["Admin"]), (req, res) => {
  const withdrawals = earnings
    .filter(e => e.transaction_type === "withdraw")
    .map(e => ({
      ...e,
      contributor_name: users.find(u => u.id === e.contributor_id)?.name || "Unknown"
    }))
    .sort((a, b) => b.id - a.id);
  res.json(withdrawals);
});

app.put("/api/admin/withdrawals/:id", authenticateToken, requireRole(["Admin"]), (req, res) => {
  const { id } = req.params;
  const { status, proof_url } = req.body;
  const earningIndex = earnings.findIndex(e => e.id === parseInt(id));

  if (earningIndex === -1) {
    return res.status(404).json({ error: "Withdrawal request not found" });
  }

  if (status) earnings[earningIndex].status = status;
  if (proof_url) (earnings[earningIndex] as any).proof_url = proof_url;
  
  res.json(earnings[earningIndex]);
});

app.get("/api/cms/articles", authenticateToken, requireRole(["Admin", "Editor"]), (req, res) => {
  res.json(articles.map(a => ({
    ...a,
    author: users.find(u => u.id === a.author_id)?.name,
    category: categories.find(c => c.id === a.category_id)
  })));
});

app.put("/api/cms/pages/:slug", authenticateToken, requireRole(["Admin", "Editor"]), (req, res) => {
  const { slug } = req.params;
  const { title, content } = req.body;
  const pageIndex = customPages.findIndex(p => p.slug === slug);

  if (pageIndex === -1) {
    return res.status(404).json({ error: "Page not found" });
  }

  const updatedPage = { ...customPages[pageIndex] };
  if (title) updatedPage.title = title;
  if (content !== undefined) updatedPage.content = content;

  customPages[pageIndex] = updatedPage;
  res.json(updatedPage);
});

app.put("/api/cms/articles/:id", authenticateToken, requireRole(["Admin", "Editor"]), (req, res) => {
  const { id } = req.params;
  const { title, content, category_id, status, thumbnail, rejection_reason } = req.body;
  const articleIndex = articles.findIndex(a => a.id === parseInt(id));

  if (articleIndex === -1) {
    return res.status(404).json({ error: "Article not found" });
  }

  const updatedArticle: any = {
    ...articles[articleIndex],
    title: title || articles[articleIndex].title,
    content: content || articles[articleIndex].content,
    category_id: category_id || articles[articleIndex].category_id,
    status: status || articles[articleIndex].status,
    thumbnail: thumbnail || articles[articleIndex].thumbnail,
  };

  if (rejection_reason !== undefined) {
    updatedArticle.rejection_reason = rejection_reason;
  }

  if (status === 'published' && articles[articleIndex].status !== 'published') {
    updatedArticle.published_at = new Date().toISOString();
  }

  articles[articleIndex] = updatedArticle;
  res.json(updatedArticle);
});

app.delete("/api/cms/articles/:id", authenticateToken, requireRole(["Admin", "Editor"]), (req, res) => {
  const { id } = req.params;
  const articleIndex = articles.findIndex(a => a.id === parseInt(id));

  if (articleIndex === -1) {
    return res.status(404).json({ error: "Article not found" });
  }

  articles.splice(articleIndex, 1);
  res.json({ message: "Article deleted successfully" });
});

// Contributor Endpoints
app.get("/api/contributor/dashboard", authenticateToken, requireRole(["Contributor", "Admin", "Editor"]), (req, res) => {
// For demo, we let admin/editor see it too, but mainly contributor logic
  const myArticles = articles.filter(a => a.author_id === req.user.id);
  const myViews = articleViews
    .filter(v => myArticles.some(a => a.id === v.article_id))
    .reduce((acc, v) => acc + v.unique_views, 0);
  
  // Rates: 10000 base + 5 per view
  const myPublishedArticles = myArticles.filter(a => a.status === 'published');
  const estimatedEarnings = (myPublishedArticles.length * 10000) + (myViews * 5);
  
  const myEarningsHistory = earnings.filter(e => e.contributor_id === req.user.id);
  const withdrawn = myEarningsHistory.filter(e => e.transaction_type === 'withdraw' && e.status !== 'rejected').reduce((acc, e) => acc + e.amount, 0);
  const balance = estimatedEarnings - withdrawn;

  const weeklyViews = Array.from({length: 7}).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const baseView = 50 + (Math.random() * 150);
    const dayViews = Math.floor(baseView * (i + 1) * (myPublishedArticles.length || 1));
    return {
      date: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }),
      views: dayViews
    };
  });

  res.json({ 
    totalArticles: myArticles.length, 
    publishedArticles: myPublishedArticles.length,
    totalViews: myViews,
    estimatedEarnings,
    balance,
    weeklyViews,
    myEarningsHistory,
    myArticles: myArticles.map(a => ({
      ...a,
      views: articleViews.find(v => v.article_id === a.id)?.unique_views || 0
    }))
  });
});

app.post("/api/contributor/articles", authenticateToken, requireRole(["Contributor", "Editor", "Admin"]), (req, res) => {
  const { title, content, category_id, status, thumbnail } = req.body;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
  
  const newArticle = {
    id: Date.now(),
    author_id: req.user.id,
    category_id: parseInt(category_id) || 1,
    title,
    slug,
    content,
    thumbnail: thumbnail || "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&q=80&w=800",
    status: status || 'draft',
    published_at: status === 'published' ? new Date().toISOString() : null,
    created_at: new Date().toISOString()
  };
  
  articles.push(newArticle as any);

  if (req.user.role === 'Contributor') {
    sendAdminEmail(
      "Input Berita Baru oleh Kontributor",
      `Halo Admin,\n\nKontributor ${req.user.name} telah mengirimkan berita baru:\n\nJudul: ${title}\nStatus: ${status || 'draft'}\n\nSilakan tinjau artikel ini di dashboard admin.`
    );
  }

  res.json(newArticle);
});

app.post("/api/contributor/withdraw", authenticateToken, requireRole(["Contributor"]), (req, res) => {
  const { amount, method, account } = req.body;
  
  // Hard limit demo logic
  if (amount < 100000) {
    return res.status(400).json({ error: "Minimum withdraw is Rp 100.000" });
  }

  earnings.push({
    id: Date.now(),
    contributor_id: req.user.id,
    amount: parseFloat(amount),
    transaction_type: "withdraw",
    status: "pending",
    description: `Withdraw to ${method} (${account || '-'})`
  } as any);

  sendAdminEmail(
    "Permintaan Withdrawal Baru",
    `Halo Admin,\n\nKontributor ${req.user.name} telah mengajukan permintaan withdrawal:\n\nJumlah: Rp ${amount.toLocaleString('id-ID')}\nMetode: ${method}\nAkun: ${account || '-'}\n\nSilakan tinjau dan proses permintaan ini melalui dashboard admin.`
  );

  res.json({ success: true, message: "Withdrawal request submitted." });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
