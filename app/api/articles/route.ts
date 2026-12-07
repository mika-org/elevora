import { NextResponse } from "next/server";
import { getPublishedArticles } from "@/lib/articles-db";

export async function GET() {
  try {
    const articles = await getPublishedArticles();
    return NextResponse.json({ articles });
  } catch (error) {
    console.error("GET /api/articles error:", error);
    return NextResponse.json({ error: "Gagal memuat artikel." }, { status: 500 });
  }
}
