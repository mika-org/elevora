import { NextResponse } from "next/server";
import { getAdminSession, hashPassword } from "@/lib/auth";
import { query } from "@/lib/db";
import {
  getAllUsers,
  isValidUsername,
  mapUserRow,
  normalizeUsername,
} from "@/lib/users-db";

const ALLOWED_ROLES = new Set(["admin", "editor"]);

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = await getAllUsers();
    return NextResponse.json({ users });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json({ error: "Gagal mengambil daftar user." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await request.json().catch(() => null);
    const name = typeof payload?.name === "string" ? payload.name.trim() : "";
    const username = normalizeUsername(payload?.username);
    const password = typeof payload?.password === "string" ? payload.password : "";
    const role =
      typeof payload?.role === "string" && ALLOWED_ROLES.has(payload.role)
        ? payload.role
        : "admin";

    if (!name || !username || !password) {
      return NextResponse.json(
        { error: "Nama, username, dan password wajib diisi." },
        { status: 400 }
      );
    }

    if (!isValidUsername(username)) {
      return NextResponse.json(
        { error: "Username minimal 3 karakter (huruf kecil, angka, titik, underscore, atau strip)." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    const existing = await query<{ id: number }>("SELECT id FROM users WHERE username = $1", [
      username,
    ]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: "Username sudah digunakan." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const { rows } = await query<{
      id: number;
      name: string;
      username: string;
      role: string;
      created_at: Date;
    }>(
      `INSERT INTO users (name, username, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, username, role, created_at`,
      [name, username, passwordHash, role]
    );

    return NextResponse.json({ user: mapUserRow(rows[0]) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return NextResponse.json({ error: "Gagal menambahkan user baru." }, { status: 500 });
  }
}
