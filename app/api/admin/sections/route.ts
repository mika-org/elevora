import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getLandingContent } from "@/lib/landing-db";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const content = await getLandingContent();
    return NextResponse.json({ content });
  } catch (error) {
    console.error("GET /api/admin/sections error:", error);
    return NextResponse.json({ error: "Gagal memuat konten landing page." }, { status: 500 });
  }
}
