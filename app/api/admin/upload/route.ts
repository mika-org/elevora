import { NextResponse } from "next/server";
import path from "node:path";
import crypto from "node:crypto";
import { getAdminSession } from "@/lib/auth";
import { saveMedia } from "@/lib/media-db";

const ALLOWED_TYPES: Record<string, { ext: string; mime: string }> = {
  "image/jpeg": { ext: ".jpg", mime: "image/jpeg" },
  "image/jpg": { ext: ".jpg", mime: "image/jpeg" },
  "image/pjpeg": { ext: ".jpg", mime: "image/jpeg" },
  "image/png": { ext: ".png", mime: "image/png" },
  "image/webp": { ext: ".webp", mime: "image/webp" },
  "image/gif": { ext: ".gif", mime: "image/gif" },
  "image/svg+xml": { ext: ".svg", mime: "image/svg+xml" },
  "image/avif": { ext: ".avif", mime: "image/avif" },
};

const EXT_FALLBACK: Record<string, { ext: string; mime: string }> = {
  ".jpg": { ext: ".jpg", mime: "image/jpeg" },
  ".jpeg": { ext: ".jpg", mime: "image/jpeg" },
  ".png": { ext: ".png", mime: "image/png" },
  ".webp": { ext: ".webp", mime: "image/webp" },
  ".gif": { ext: ".gif", mime: "image/gif" },
  ".svg": { ext: ".svg", mime: "image/svg+xml" },
  ".avif": { ext: ".avif", mime: "image/avif" },
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "File gambar wajib diunggah." }, { status: 400 });
    }

    const normalizedType = (file.type || "").toLowerCase();
    const rawExt = path.extname(file.name || "").toLowerCase();
    const resolved = ALLOWED_TYPES[normalizedType] ?? EXT_FALLBACK[rawExt];

    if (!resolved) {
      return NextResponse.json(
        { error: "Format gambar harus JPG, PNG, WebP, GIF, SVG, atau AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 10MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${resolved.ext}`;

    await saveMedia(fileName, resolved.mime, buffer);

    return NextResponse.json({ url: `/api/media/${fileName}` }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/upload error:", error);
    return NextResponse.json({ error: "Gagal mengunggah gambar." }, { status: 500 });
  }
}
