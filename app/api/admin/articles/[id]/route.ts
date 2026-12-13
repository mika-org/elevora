import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { query } from "@/lib/db";
import {
  ensureArticlesSchema,
  isValidCategory,
  mapRowToArticle,
  sanitizeBlocks,
  slugify,
  type ArticleRow,
} from "@/lib/articles-db";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "ID berita tidak valid." }, { status: 400 });
    }

    const { rows } = await query<ArticleRow>(
      `SELECT id, slug, title, excerpt, category, date, cover_image, body, published, author_id, created_at, updated_at
       FROM articles WHERE id = $1 LIMIT 1`,
      [numericId]
    );

    if (!rows[0]) {
      return NextResponse.json({ error: "Berita tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ article: mapRowToArticle(rows[0]) });
  } catch (error) {
    console.error("GET /api/admin/articles/[id] error:", error);
    return NextResponse.json({ error: "Gagal mengambil detail berita." }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "ID berita tidak valid." }, { status: 400 });
    }

    await ensureArticlesSchema();

    const existingRes = await query<{ slug: string }>("SELECT slug FROM articles WHERE id = $1", [
      numericId,
    ]);
    if (!existingRes.rows[0]) {
      return NextResponse.json({ error: "Berita tidak ditemukan." }, { status: 404 });
    }
    const previousSlug = existingRes.rows[0].slug;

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

    const nextSlug = slugify(rawSlug || title) || previousSlug;

    const conflict = await query<{ id: number }>(
      "SELECT id FROM articles WHERE slug = $1 AND id <> $2",
      [nextSlug, numericId]
    );
    if (conflict.rows.length > 0) {
      return NextResponse.json(
        { error: "Slug sudah dipakai berita lain. Gunakan slug berbeda." },
        { status: 409 }
      );
    }

    const { rows } = await query<ArticleRow>(
      `UPDATE articles
       SET slug = $1,
           title = $2,
           excerpt = $3,
           category = $4,
           date = $5,
           cover_image = $6,
           body = $7::jsonb,
           published = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING id, slug, title, excerpt, category, date, cover_image, body, published, author_id, created_at, updated_at`,
      [nextSlug, title, excerpt, category, date, coverImage, JSON.stringify(body), published, numericId]
    );

    revalidatePath("/artikel");
    revalidatePath(`/artikel/${previousSlug}`);
    revalidatePath(`/artikel/${nextSlug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ article: mapRowToArticle(rows[0]) });
  } catch (error) {
    console.error("PUT /api/admin/articles/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui berita." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "ID berita tidak valid." }, { status: 400 });
    }

    const { rows } = await query<{ slug: string }>(
      "DELETE FROM articles WHERE id = $1 RETURNING slug",
      [numericId]
    );

    if (!rows[0]) {
      return NextResponse.json({ error: "Berita tidak ditemukan." }, { status: 404 });
    }

    revalidatePath("/artikel");
    revalidatePath(`/artikel/${rows[0].slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/articles/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus berita." }, { status: 500 });
  }
}
