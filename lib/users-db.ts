import { query } from "@/lib/db";

export interface AdminUserRecord {
  id: number;
  name: string;
  username: string;
  role: string;
  createdAt: string;
}

interface UserDbRow {
  id: number;
  name: string;
  username: string;
  role: string;
  created_at: Date | string;
}

export function mapUserRow(row: UserDbRow): AdminUserRecord {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    role: row.role,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export function normalizeUsername(raw: unknown): string {
  return typeof raw === "string" ? raw.trim().toLowerCase() : "";
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9._-]{3,50}$/.test(username);
}

export async function getAllUsers(): Promise<AdminUserRecord[]> {
  const { rows } = await query<UserDbRow>(
    `SELECT id, name, username, role, created_at
     FROM users
     ORDER BY created_at ASC, id ASC`
  );
  return rows.map(mapUserRow);
}
