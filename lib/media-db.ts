import { readFile } from "node:fs/promises";
import path from "node:path";
import { query } from "@/lib/db";

export interface StoredMedia {
  filename: string;
  mimeType: string;
  size: number;
  data: Buffer;
}

let mediaTableEnsured = false;

export async function ensureMediaTable(): Promise<void> {
  if (mediaTableEnsured) return;
  await query(`
    CREATE TABLE IF NOT EXISTS uploaded_media (
      filename VARCHAR(255) PRIMARY KEY,
      mime_type VARCHAR(100) NOT NULL,
      size INTEGER NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  mediaTableEnsured = true;
}

export function sanitizeMediaFilename(raw: string): string | null {
  const base = path.basename(raw || "").trim();
  if (!base || !/^[a-zA-Z0-9._-]+$/.test(base)) {
    return null;
  }
  return base;
}

export function guessMimeTypeFromExt(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".svg":
      return "image/svg+xml";
    case ".avif":
      return "image/avif";
    default:
      return "application/octet-stream";
  }
}

export async function saveMedia(
  filename: string,
  mimeType: string,
  buffer: Buffer
): Promise<void> {
  await ensureMediaTable();
  await query(
    `INSERT INTO uploaded_media (filename, mime_type, size, data)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (filename)
     DO UPDATE SET mime_type = EXCLUDED.mime_type, size = EXCLUDED.size, data = EXCLUDED.data`,
    [filename, mimeType, buffer.byteLength, buffer]
  );
}

export async function getMediaByFilename(rawFilename: string): Promise<StoredMedia | null> {
  const safeName = sanitizeMediaFilename(rawFilename);
  if (!safeName) return null;

  try {
    await ensureMediaTable();
    const { rows } = await query<{
      filename: string;
      mime_type: string;
      size: number;
      data: Buffer;
    }>(
      `SELECT filename, mime_type, size, data
       FROM uploaded_media
       WHERE filename = $1
       LIMIT 1`,
      [safeName]
    );

    if (rows[0]) {
      return {
        filename: rows[0].filename,
        mimeType: rows[0].mime_type,
        size: rows[0].size,
        data: Buffer.isBuffer(rows[0].data) ? rows[0].data : Buffer.from(rows[0].data),
      };
    }
  } catch (error) {
    console.error("Failed reading media from PostgreSQL, trying disk fallback:", error);
  }

  // Fallback for legacy files previously stored in public/uploads/
  try {
    const legacyPath = path.join(process.cwd(), "public", "uploads", safeName);
    const diskBuffer = await readFile(legacyPath);
    return {
      filename: safeName,
      mimeType: guessMimeTypeFromExt(safeName),
      size: diskBuffer.byteLength,
      data: diskBuffer,
    };
  } catch {
    return null;
  }
}

export function buildMediaResponse(media: StoredMedia): Response {
  const headers: Record<string, string> = {
    "Content-Type": media.mimeType,
    "Content-Length": String(media.data.byteLength),
    "Cache-Control": "public, max-age=31536000, immutable",
  };

  // Prevent script execution if an SVG is opened directly
  if (media.mimeType === "image/svg+xml") {
    headers["Content-Security-Policy"] =
      "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox";
  }

  return new Response(new Uint8Array(media.data), {
    status: 200,
    headers,
  });
}
