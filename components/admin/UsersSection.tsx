"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import type { AdminUserRecord } from "@/lib/users-db";
import { cn } from "@/lib/utils";

interface UsersSectionProps {
  users: AdminUserRecord[];
  currentUserId: number;
  onUsersChange: (users: AdminUserRecord[]) => void;
  onCurrentUserUpdated: (updated: { name: string; username: string; role: string }) => void;
  onToast: (message: string) => void;
  createSignal: number;
}

export function UsersSection({
  users,
  currentUserId,
  onUsersChange,
  onCurrentUserUpdated,
  onToast,
  createSignal,
}: UsersSectionProps) {
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("admin");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Track external "Tambah User" trigger from top header
  const [lastSignal, setLastSignal] = useState(createSignal);
  if (createSignal !== lastSignal) {
    setLastSignal(createSignal);
    setEditingUser(null);
    setName("");
    setUsername("");
    setRole("admin");
    setPassword("");
    setError("");
    setModalOpen(true);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, query]);

  function openCreate() {
    setEditingUser(null);
    setName("");
    setUsername("");
    setRole("admin");
    setPassword("");
    setError("");
    setModalOpen(true);
  }

  function openEdit(user: AdminUserRecord) {
    setEditingUser(user);
    setName(user.name);
    setUsername(user.username);
    setRole(user.role);
    setPassword("");
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const isEdit = Boolean(editingUser);
      const url = isEdit ? `/api/admin/users/${editingUser!.id}` : "/api/admin/users";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          username: username.trim().toLowerCase(),
          role,
          ...(password ? { password } : {}),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan data user.");
        setSaving(false);
        return;
      }

      const saved: AdminUserRecord = data.user;
      if (isEdit) {
        onUsersChange(users.map((u) => (u.id === saved.id ? saved : u)));
        if (saved.id === currentUserId) {
          onCurrentUserUpdated({ name: saved.name, username: saved.username, role: saved.role });
        }
        onToast(`User @${saved.username} berhasil diperbarui.`);
      } else {
        onUsersChange([...users, saved]);
        onToast(`User @${saved.username} berhasil ditambahkan.`);
      }

      setSaving(false);
      setModalOpen(false);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setSaving(false);
    }
  }

  async function handleDelete(user: AdminUserRecord) {
    if (user.id === currentUserId) return;
    const confirmed = window.confirm(
      `Hapus user "${user.name}" (@${user.username})? Akses login user ini akan dicabut.`
    );
    if (!confirmed) return;

    setDeletingId(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error || "Gagal menghapus user.");
      } else {
        onUsersChange(users.filter((u) => u.id !== user.id));
        onToast(`User @${user.username} berhasil dihapus.`);
      }
    } catch {
      alert("Tidak dapat terhubung ke server.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Cari user</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau username..."
            className="h-10 w-full rounded-full border-[1.5px] border-ink/20 bg-white pl-10 pr-4 text-sm text-ink outline-none focus:border-blue"
          />
        </label>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(30,121,238,0.75)] transition hover:bg-[#1468d6]"
        >
          <Plus className="h-4 w-4" />
          Tambah User
        </button>
      </div>

      {/* Users Table Card */}
      <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink/10 bg-cream/60 text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <tr>
                <th className="px-5 py-3.5">Pengguna</th>
                <th className="px-5 py-3.5">Username</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-ink-soft">
                    Tidak ada user yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((user) => {
                  const isMe = user.id === currentUserId;
                  return (
                    <tr key={user.id} className="transition hover:bg-cream/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky text-xs font-bold uppercase text-blue">
                            {user.name.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-semibold text-ink">
                              {user.name}
                              {isMe && (
                                <span className="ml-2 rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-ink">
                                  Anda
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-ink-soft">
                        @{user.username}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
                            user.role === "admin"
                              ? "bg-lavender text-purple"
                              : "bg-butter text-ink"
                          )}
                        >
                          {user.role === "admin" ? (
                            <Shield className="h-3 w-3" />
                          ) : (
                            <UserCheck className="h-3 w-3" />
                          )}
                          {user.role}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(user)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink/15 bg-cream px-3 text-xs font-semibold text-ink transition hover:bg-yellow/50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={isMe || deletingId === user.id}
                            onClick={() => handleDelete(user)}
                            title={
                              isMe ? "Tidak dapat menghapus akun sendiri" : "Hapus user"
                            }
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-coral/30 bg-peach/60 px-3 text-xs font-semibold text-ink transition hover:bg-coral hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {deletingId === user.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink/10 bg-cream px-6 py-4">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-blue" />
                <h2 className="text-base font-extrabold text-ink">
                  {editingUser ? "Edit User" : "Tambah User Baru"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft hover:bg-ink/5 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && (
                <div className="rounded-xl border border-coral/40 bg-peach px-3.5 py-2.5 text-xs font-medium text-ink">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">Username *</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="contoh: budi.editor"
                  className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 font-mono text-sm outline-none focus:border-blue focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3 text-sm outline-none focus:border-blue focus:bg-white"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  {editingUser ? "Reset Password (Opsional)" : "Password *"}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    editingUser ? "Kosongkan jika tidak diubah" : "Minimal 6 karakter"
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 rounded-xl border border-ink/15 px-4 text-xs font-semibold text-ink hover:bg-cream"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue px-4 text-xs font-semibold text-white hover:bg-[#1468d6] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {editingUser ? "Simpan Perubahan" : "Buat User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
