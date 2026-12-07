import type { MetadataRoute } from "next";
import { getPublishedArticles } from "@/lib/articles-db";

export const dynamic = "force-dynamic";

function toValidDate(value: string | undefined): Date {
  if (!value) return new Date();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://elevore.web.id";
  const articles = await getPublishedArticles();
  const now = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/artikel`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...articles.map((a) => ({
      url: `${baseUrl}/artikel/${encodeURIComponent(a.slug)}`,
      lastModified: toValidDate(a.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
