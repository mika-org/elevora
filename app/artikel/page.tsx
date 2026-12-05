import type { Metadata } from "next";
import { ArticleList } from "@/components/artikel/ArticleList";
import { getPublishedArticles } from "@/lib/articles-db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Artikel & Berita — Elevore",
  description: "Semua berita, tips, dan cerita UMKM yang mungkin bisa bantu bisnis kamu berkembang.",
  alternates: { canonical: "/artikel" },
};

export default async function ArtikelPage() {
  const articles = await getPublishedArticles();
  return <ArticleList articles={articles} />;
}
