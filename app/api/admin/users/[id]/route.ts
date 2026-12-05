import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  getAuthCookieOptions,
  hashPassword,
  signAdminToken,
} from "@/lib/auth";
import { query } from "@/lib/db";
import { isValidUsername, mapUserRow, normalizeUsername } from "@/lib/users-db";

const ALLOWED_ROLES = new Set(["admin", "editor"]);

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "ID user tidak valid." }, { status: 400 });
    }

    const payload = await request.json().catch(() => null);
    const name = typeof payload?.name === "string" ? payload.name.trim() : "";
    const username = normalizeUsername(payload?.username);
    const password = typeof payload?.password === "string" ? payload.password : "";
    const role =
      typeof payload?.role === "string" && ALLOWED_ROLES.has(payload.role)
        ? payload.role
        : "admin";

    if (!name || !username) {
      return NextResponse.json({ error: "Nama dan username wajib diisi." }, { status: 400 });
    }

    if (!isValidUsername(username)) {
      return NextResponse.json(
        { error: "Username minimal 3 karakter (huruf kecil, angka, titik, underscore, atau strip)." },
        { status: 400 }
      );
    }

    if (password && password.length < 6) {
      return NextResponse.json({ error: "Password baru minimal 6 karakter." }, { status: 400 });
    }

    const conflict = await query<{ id: number }>(
      "SELECT id FROM users WHERE username = $1 AND id <> $2",
      [username, numericId]
    );
    if (conflict.rows.length > 0) {
      return NextResponse.json({ error: "Username sudah dipakai user lain." }, { status: 409 });
    }

    let updatedRow;
    if (password) {
      const passwordHash = await hashPassword(password);
      const { rows } = await query<{
        id: number;
        name: string;
        username: string;
        role: string;
        created_at: Date;
      }>(
        `UPDATE users
         SET name = $1, username = $2, role = $3, password_hash = $4, updated_at = NOW()
         WHERE id = $5
         RETURNING id, name, username, role, created_at`,
        [name, username, role, passwordHash, numericId]
      );
      updatedRow = rows[0];
    } else {
      const { rows } = await query<{
        id: number;
        name: string;
        username: string;
        role: string;
        created_at: Date;
      }>(
        `UPDATE users
         SET name = $1, username = $2, role = $3, updated_at = NOW()
         WHERE id = $4
         RETURNING id, name, username, role, created_at`,
        [name, username, role, numericId]
      );
      updatedRow = rows[0];
    }

    if (!updatedRow) {
      return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
    }

    const mapped = mapUserRow(updatedRow);
    const response = NextResponse.json({ user: mapped });

    // Refresh JWT cookie if editing currently signed-in user
    if (Number(session.sub) === numericId) {
      const token = await signAdminToken({
        id: mapped.id,
        username: mapped.username,
        name: mapped.name,
        role: mapped.role,
      });
      response.cookies.set(ADMIN_COOKIE_NAME, token, getAuthCookieOptions());
    }

    return response;
  } catch (error) {
    console.error("PUT /api/admin/users/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui user." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "ID user tidak valid." }, { status: 400 });
    }

    if (Number(session.sub) === numericId) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun yang sedang digunakan." },
        { status: 400 }
      );
    }

    const { rows } = await query<{ id: number }>(
      "DELETE FROM users WHERE id = $1 RETURNING id",
      [numericId]
    );
    if (!rows[0]) {
      return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/users/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus user." }, { status: 500 });
  }
}
