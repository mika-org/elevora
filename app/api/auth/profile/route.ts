import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  getAuthCookieOptions,
  signAdminToken,
} from "@/lib/auth";
import { query } from "@/lib/db";
import { isValidUsername, normalizeUsername } from "@/lib/users-db";

export async function PUT(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = Number(session.sub);
    const payload = await request.json().catch(() => null);
    const name = typeof payload?.name === "string" ? payload.name.trim() : "";
    const username = normalizeUsername(payload?.username);

    if (!name || !username) {
      return NextResponse.json({ error: "Nama dan username wajib diisi." }, { status: 400 });
    }

    if (!isValidUsername(username)) {
      return NextResponse.json(
        { error: "Username minimal 3 karakter (huruf kecil, angka, titik, underscore, atau strip)." },
        { status: 400 }
      );
    }

    const conflict = await query<{ id: number }>(
      "SELECT id FROM users WHERE username = $1 AND id <> $2",
      [username, userId]
    );
    if (conflict.rows.length > 0) {
      return NextResponse.json({ error: "Username sudah dipakai user lain." }, { status: 409 });
    }

    const { rows } = await query<{ id: number; name: string; username: string; role: string }>(
      `UPDATE users
       SET name = $1, username = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, username, role`,
      [name, username, userId]
    );

    if (!rows[0]) {
      return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
    }

    const updated = rows[0];
    const token = await signAdminToken(updated);
    const response = NextResponse.json({ user: updated });
    response.cookies.set(ADMIN_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    console.error("PUT /api/auth/profile error:", error);
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }
}
