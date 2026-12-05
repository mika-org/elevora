"use client";

import { useState } from "react";
import { X, Loader2, KeyRound } from "lucide-react";

export function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal mengubah password.");
      } else {
        setSuccess("Password berhasil diperbarui!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 bg-cream px-6 py-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-blue" />
            <h2 className="text-base font-extrabold text-ink">Ubah Password Admin</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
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
          {success && (
            <div className="rounded-xl border border-teal/40 bg-mint px-3.5 py-2.5 text-xs font-medium text-ink">
              {success}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-ink">Password Lama</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">Password Baru</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">Konfirmasi Password Baru</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-ink/15 px-4 text-xs font-semibold text-ink hover:bg-cream"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue px-4 text-xs font-semibold text-white hover:bg-[#1468d6] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
