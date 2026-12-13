import { Pool } from "pg";
import bcrypt from "bcryptjs";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("ERROR: DATABASE_URL is not set in .env");
  process.exit(1);
}

const DEFAULT_ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "AdminElevore2026!";
const DEFAULT_ADMIN_NAME = process.env.ADMIN_NAME || "Admin Elevore";

const SEED_ARTICLES = [
  {
    slug: "pesanan-numpuk-di-wa",
    title: "Pesanan numpuk di WA? Ini tanda usahamu siap dirapikan",
    excerpt: "Kalau kamu sering scroll chat buat cari satu pesanan, itu sinyal yang jelas.",
    category: "tips-bisnis",
    date: "2026-11-10",
    body: [
      {
        type: "p",
        text: "Banyak usaha mulai dari WhatsApp. Wajar, karena mudah dan semua pelanggan sudah punya. Masalahnya muncul saat pesanan makin banyak.",
      },
      { type: "h2", text: "Tanda-tandanya" },
      {
        type: "ul",
        items: [
          "Kamu scroll panjang untuk mencari satu pesanan.",
          "Ada pesanan yang terlewat atau tercatat dua kali.",
          "Kamu harus menyalin pesanan ke buku atau spreadsheet.",
          "Karyawan bertanya hal yang sama berulang-ulang.",
        ],
      },
      { type: "h2", text: "Apa yang bisa dilakukan" },
      {
        type: "p",
        text: "Langkah pertama bukan beli aplikasi. Catat dulu alur pesananmu: dari mana masuk, siapa yang mencatat, dan ke mana datanya pergi. Dari situ kelihatan bagian mana yang paling memakan waktu.",
      },
      {
        type: "p",
        text: "Setelah itu, sistem pesanan bisa mengumpulkan semuanya di satu tempat, jadi nggak ada lagi yang tercecer di chat.",
      },
    ],
  },
  {
    slug: "kenapa-stok-sering-selisih",
    title: "Kenapa stok sering selisih, dan cara mencarinya",
    excerpt: "Selisih stok jarang soal barang hilang. Biasanya soal catatan yang terlambat.",
    category: "tips-it",
    date: "2026-11-10",
    body: [
      {
        type: "p",
        text: "Stok di rak bilang 12, catatan bilang 15. Hampir semua pemilik usaha pernah mengalaminya.",
      },
      { type: "h2", text: "Penyebab yang paling sering" },
      {
        type: "ul",
        items: [
          "Barang keluar tapi belum dicatat.",
          "Catatan dibuat di akhir hari, bukan saat barang bergerak.",
          "Beberapa orang mencatat dengan cara berbeda.",
          "Retur atau barang rusak tidak masuk catatan.",
        ],
      },
      { type: "h2", text: "Cara mencarinya" },
      {
        type: "p",
        text: "Mulai dari satu barang saja. Catat setiap kali barang itu keluar dan masuk selama seminggu, lalu bandingkan dengan jumlah di rak. Selisihnya biasanya menunjuk ke langkah mana yang bocor.",
      },
      {
        type: "p",
        text: "Kalau mencatat manual terasa berat, itu tanda pencatatan stok bisa dibantu sistem: setiap perubahan tercatat saat itu juga, jadi selisihnya gampang dilacak.",
      },
    ],
  },
  {
    slug: "kenapa-lihat-mockup-dulu",
    title: "Kenapa lihat mockup dulu itu penting",
    excerpt:
      "Mockup itu gambar tampilan sebelum apa pun dikerjakan. Kamu menilai dulu, baru memutuskan.",
    category: "cerita-umkm",
    date: "2026-11-10",
    body: [
      {
        type: "p",
        text: "Banyak proyek digital bermasalah bukan karena teknologinya, tapi karena salah paham soal tampilan dan alur. Mockup mencegah itu.",
      },
      { type: "h2", text: "Apa itu mockup" },
      {
        type: "p",
        text: "Mockup adalah rancangan tampilan website atau aplikasi. Belum bisa dipakai sungguhan, tapi kamu sudah bisa melihat bentuk, warna, dan letak tombolnya.",
      },
      { type: "h2", text: "Kenapa penting" },
      {
        type: "ul",
        items: [
          "Kamu melihat hasilnya sebelum pekerjaan dimulai.",
          "Revisi di tahap ini jauh lebih mudah.",
          "Komitmen baru terjadi setelah kamu cocok.",
        ],
      },
      {
        type: "p",
        text: "Begitu cara kami bekerja di Elevore: ngobrol, saran, mockup, baru development.",
      },
    ],
  },
  {
    slug: "cms-itu-apa",
    title: "CMS itu apa? Penjelasan simpel dijamin ngerti",
    excerpt: "CMS itu panel untuk mengubah isi website sendiri, tanpa menghubungi pembuatnya.",
    category: "tips-marketing",
    date: "2026-11-10",
    body: [
      {
        type: "p",
        text: "Pernah mau ganti harga atau foto di website, tapi harus menunggu orang lain? Di situlah CMS berguna.",
      },
      { type: "h2", text: "Apa yang bisa kamu ubah" },
      {
        type: "ul",
        items: ["Teks dan judul", "Foto produk", "Harga dan daftar layanan", "Artikel atau pengumuman"],
      },
      { type: "h2", text: "Perlu paham teknis?" },
      {
        type: "p",
        text: "Tidak. CMS dibuat supaya mengubah isi semudah mengisi formulir. Di Elevore, CMS-nya gratis untuk setiap website yang kami buat.",
      },
    ],
  },
];

async function main() {
  const pool = new Pool({ connectionString: DATABASE_URL });

  try {
    console.log("Initializing PostgreSQL tables...");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        username VARCHAR(100) NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role VARCHAR(32) NOT NULL DEFAULT 'admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(255) NOT NULL UNIQUE,
        title VARCHAR(255) NOT NULL,
        excerpt TEXT NOT NULL,
        category VARCHAR(50) NOT NULL DEFAULT 'berita',
        date VARCHAR(10) NOT NULL,
        cover_image TEXT,
        body JSONB NOT NULL DEFAULT '[]'::jsonb,
        published BOOLEAN NOT NULL DEFAULT TRUE,
        author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Migrate legacy admins table / FK if present
    await pool.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.tables
          WHERE table_schema = current_schema() AND table_name = 'admins'
        ) THEN
          ALTER TABLE articles DROP CONSTRAINT IF EXISTS articles_author_id_fkey;
          UPDATE articles SET author_id = NULL;
          DROP TABLE admins;
          ALTER TABLE articles
            ADD CONSTRAINT articles_author_id_fkey
            FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL;
        END IF;
      END $$;
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_articles_published_date
      ON articles (published, date DESC, created_at DESC);
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS site_sections (
        key VARCHAR(64) PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS uploaded_media (
        filename VARCHAR(255) PRIMARY KEY,
        mime_type VARCHAR(100) NOT NULL,
        size INTEGER NOT NULL,
        data BYTEA NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const existingUser = await pool.query("SELECT id, username FROM users WHERE username = $1", [
      DEFAULT_ADMIN_USERNAME.toLowerCase(),
    ]);

    let adminId;
    if (existingUser.rows.length === 0) {
      const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 12);
      const inserted = await pool.query(
        `INSERT INTO users (name, username, password_hash, role)
         VALUES ($1, $2, $3, 'admin')
         RETURNING id`,
        [DEFAULT_ADMIN_NAME, DEFAULT_ADMIN_USERNAME.toLowerCase(), passwordHash]
      );
      adminId = inserted.rows[0].id;
      console.log(`Created default admin user: ${DEFAULT_ADMIN_USERNAME}`);
    } else {
      adminId = existingUser.rows[0].id;
      console.log(`User already exists: ${DEFAULT_ADMIN_USERNAME}`);
    }

    await pool.query("UPDATE articles SET author_id = $1 WHERE author_id IS NULL", [adminId]);

    for (const article of SEED_ARTICLES) {
      await pool.query(
        `INSERT INTO articles (slug, title, excerpt, category, date, body, published, author_id)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, TRUE, $7)
         ON CONFLICT (slug) DO NOTHING`,
        [
          article.slug,
          article.title,
          article.excerpt,
          article.category,
          article.date,
          JSON.stringify(article.body),
          adminId,
        ]
      );
    }

    const { rows: countRows } = await pool.query("SELECT COUNT(*)::int AS total FROM articles");
    console.log(`Database ready! Total articles in DB: ${countRows[0].total}`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
