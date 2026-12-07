import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  ADMIN_COOKIE_NAME,
  getAuthCookieOptions,
  signAdminToken,
  verifyPassword,
} from "@/lib/auth";

interface UserRow {
  id: number;
  name: string;
  username: string;
  password_hash: string;
  role: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const { rows } = await query<UserRow>(
      "SELECT id, name, username, password_hash, role FROM users WHERE username = $1 LIMIT 1",
      [username]
    );

    const user = rows[0];
    if (!user) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    const token = await signAdminToken({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server saat login." },
      { status: 500 }
    );
  }
}
