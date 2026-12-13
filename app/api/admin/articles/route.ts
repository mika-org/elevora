import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { query } from "@/lib/db";
import {
  ensureArticlesSchema,
  getAllAdminArticles,
  isValidCategory,
  mapRowToArticle,
  sanitizeBlocks,
  slugify,
  type ArticleRow,
} from "@/lib/articles-db";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const articles = await getAllAdminArticles();
    return NextResponse.json({ articles });
  } catch (error) {
    console.error("GET /api/admin/articles error:", error);
    return NextResponse.json({ error: "Gagal mengambil daftar berita." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await request.json().catch(() => null);
    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    const title = typeof payload.title === "string" ? payload.title.trim() : "";
    const excerpt = typeof payload.excerpt === "string" ? payload.excerpt.trim() : "";
    const rawSlug = typeof payload.slug === "string" ? payload.slug.trim() : "";
    const category = isValidCategory(payload.category) ? payload.category : "berita";
    const date =
      typeof payload.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(payload.date)
        ? payload.date
        : new Date().toISOString().slice(0, 10);
    const coverImage =
      typeof payload.coverImage === "string" && payload.coverImage.trim()
        ? payload.coverImage.trim()
        : null;
    const published = typeof payload.published === "boolean" ? payload.published : true;
    const body = sanitizeBlocks(payload.body);

    if (!title || !excerpt) {
      return NextResponse.json(
        { error: "Judul dan ringkasan berita wajib diisi." },
        { status: 400 }
      );
    }

    if (body.length === 0) {
      return NextResponse.json(
        { error: "Isi berita minimal memiliki 1 blok konten." },
        { status: 400 }
      );
    }

    await ensureArticlesSchema();

    const baseSlug = slugify(rawSlug || title) || `berita-${Date.now()}`;
    let finalSlug = baseSlug;

    const existing = await query<{ id: number }>("SELECT id FROM articles WHERE slug = $1", [
      finalSlug,
    ]);
    if (existing.rows.length > 0) {
      finalSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const { rows } = await query<ArticleRow>(
      `INSERT INTO articles (slug, title, excerpt, category, date, cover_image, body, published, author_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9)
       RETURNING id, slug, title, excerpt, category, date, cover_image, body, published, author_id, created_at, updated_at`,
      [
        finalSlug,
        title,
        excerpt,
        category,
        date,
        coverImage,
        JSON.stringify(body),
        published,
        Number(session.sub) || null,
      ]
    );

    revalidatePath("/artikel");
    revalidatePath(`/artikel/${finalSlug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ article: mapRowToArticle(rows[0]) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/articles error:", error);
    return NextResponse.json({ error: "Gagal menyimpan berita baru." }, { status: 500 });
  }
}
