import { query } from "@/lib/db";
import {
  ARTICLES,
  CATEGORIES,
  type Article,
  type ArticleBlock,
  type CategoryKey,
} from "@/lib/articles";

export interface ArticleRow {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  cover_image: string | null;
  body: ArticleBlock[];
  published: boolean;
  author_id: number | null;
  created_at: string;
  updated_at: string;
}

let articlesSchemaEnsured = false;

export async function ensureArticlesSchema(): Promise<void> {
  if (articlesSchemaEnsured) return;
  await query(`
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
      author_id INTEGER,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await query(`ALTER TABLE articles ADD COLUMN IF NOT EXISTS cover_image TEXT;`);
  articlesSchemaEnsured = true;
}

export function isValidCategory(value: unknown): value is CategoryKey {
  return typeof value === "string" && value in CATEGORIES;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

function sanitizeHtml(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export function sanitizeBlocks(raw: unknown): ArticleBlock[] {
  if (!Array.isArray(raw)) return [];
  const blocks: ArticleBlock[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const candidate = item as Record<string, unknown>;
    if (candidate.type === "p" || candidate.type === "h2") {
      const text = typeof candidate.text === "string" ? candidate.text.trim() : "";
      if (text) {
        blocks.push({ type: candidate.type, text });
      }
    } else if (candidate.type === "ul" && Array.isArray(candidate.items)) {
      const items = candidate.items
        .filter((i): i is string => typeof i === "string")
        .map((i) => i.trim())
        .filter(Boolean);
      if (items.length > 0) {
        blocks.push({ type: "ul", items });
      }
    } else if (candidate.type === "html" && typeof candidate.html === "string") {
      const cleaned = sanitizeHtml(candidate.html).trim();
      const plainText = cleaned.replace(/<[^>]+>/g, "").trim();
      const hasImage = /<img\b[^>]*\bsrc\s*=/i.test(cleaned);
      if (plainText || hasImage) {
        blocks.push({ type: "html", html: cleaned });
      }
    }
  }

  return blocks;
}

export function mapRowToArticle(row: ArticleRow): Article {
  const category: CategoryKey = isValidCategory(row.category) ? row.category : "berita";
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category,
    date: row.date,
    coverImage: row.cover_image,
    published: row.published,
    body: Array.isArray(row.body) ? row.body : [],
  };
}

export async function getPublishedArticles(): Promise<Article[]> {
  try {
    await ensureArticlesSchema();
    const { rows } = await query<ArticleRow>(
      `SELECT id, slug, title, excerpt, category, date, cover_image, body, published, author_id, created_at, updated_at
       FROM articles
       WHERE published = TRUE
       ORDER BY date DESC, created_at DESC`
    );
    return rows.map(mapRowToArticle);
  } catch (error) {
    console.error("Failed to fetch published articles from DB, falling back to static:", error);
    return ARTICLES;
  }
}

export async function getPublishedArticleBySlug(slug: string): Promise<Article | null> {
  try {
    await ensureArticlesSchema();
    const { rows } = await query<ArticleRow>(
      `SELECT id, slug, title, excerpt, category, date, cover_image, body, published, author_id, created_at, updated_at
       FROM articles
       WHERE slug = $1 AND published = TRUE
       LIMIT 1`,
      [slug]
    );
    if (rows[0]) return mapRowToArticle(rows[0]);
    return null;
  } catch (error) {
    console.error("Failed to fetch article by slug from DB, falling back to static:", error);
    return ARTICLES.find((a) => a.slug === slug) ?? null;
  }
}

export async function getAllAdminArticles(): Promise<Article[]> {
  await ensureArticlesSchema();
  const { rows } = await query<ArticleRow>(
    `SELECT id, slug, title, excerpt, category, date, cover_image, body, published, author_id, created_at, updated_at
     FROM articles
     ORDER BY date DESC, created_at DESC`
  );
  return rows.map(mapRowToArticle);
}
