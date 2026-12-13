import { NextResponse } from "next/server";
import { buildMediaResponse, getMediaByFilename } from "@/lib/media-db";

type RouteContext = {
  params: Promise<{ filename: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { filename } = await context.params;
  const media = await getMediaByFilename(filename);
  if (!media) {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
  }
  return buildMediaResponse(media);
}
