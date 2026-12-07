import { NextResponse, type NextRequest } from "next/server";
import { WHATSAPP_NUMBER } from "@/lib/site";

const DEFAULT_TEXT = "Halo Elevore, aku mau ngobrol soal bisnisku";

export function GET(request: NextRequest) {
  const text = request.nextUrl.searchParams.get("text")?.trim() || DEFAULT_TEXT;
  const destination = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  const response = NextResponse.redirect(destination, 302);
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}
