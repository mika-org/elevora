import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isLandingSectionKey, upsertLandingSection } from "@/lib/landing-db";

type RouteContext = {
  params: Promise<{ key: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { key } = await context.params;
    if (!isLandingSectionKey(key)) {
      return NextResponse.json({ error: "Section tidak ditemukan." }, { status: 404 });
    }

    const payload = await request.json().catch(() => null);
    if (!payload || typeof payload !== "object" || !payload.data) {
      return NextResponse.json({ error: "Data section tidak valid." }, { status: 400 });
    }

    const saved = await upsertLandingSection(key, payload.data);
    if (key === "branding") {
      revalidatePath("/", "layout");
    } else {
      revalidatePath("/");
    }

    return NextResponse.json({ key, data: saved });
  } catch (error) {
    console.error("PUT /api/admin/sections/[key] error:", error);
    return NextResponse.json({ error: "Gagal menyimpan perubahan section." }, { status: 500 });
  }
}
