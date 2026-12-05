"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, Loader2, Save, UserCog } from "lucide-react";

interface SettingsSectionProps {
  admin: {
    id: number;
    name: string;
    username: string;
    role: string;
  };
  onProfileUpdated: (updated: { name: string; username: string; role: string }) => void;
  onToast: (message: string) => void;
}

export function SettingsSection({
  admin,
  onProfileUpdated,
  onToast,
}: SettingsSectionProps) {
  // Profile state
  const [name, setName] = useState(admin.name);
  const [username, setUsername] = useState(admin.username);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setProfileError("");
    setSavingProfile(true);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          username: username.trim().toLowerCase(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProfileError(data.error || "Gagal menyimpan profil.");
      } else if (data.user) {
        onProfileUpdated({
          name: data.user.name,
          username: data.user.username,
          role: data.user.role,
        });
        onToast("Profil akun berhasil diperbarui.");
      }
    } catch {
      setProfileError("Tidak dapat terhubung ke server.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi password baru tidak cocok.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPasswordError(data.error || "Gagal mengubah password.");
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        onToast("Password berhasil diperbarui.");
      }
    } catch {
      setPasswordError("Tidak dapat terhubung ke server.");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Profil Akun */}
      <section className="rounded-3xl border border-ink/10 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-sky text-blue">
            <UserCog className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-ink">Profil Akun</h2>
            <p className="text-xs text-ink-soft">
              Perbarui nama tampilan dan username akun Anda.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
          {profileError && (
            <div className="rounded-xl border border-coral/40 bg-peach px-3.5 py-2.5 text-xs font-medium text-ink">
              {profileError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-ink">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm text-ink outline-none focus:border-blue focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 font-mono text-sm text-ink outline-none focus:border-blue focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">Role</label>
            <input
              type="text"
              disabled
              value={admin.role}
              className="mt-1.5 h-10 w-full rounded-xl border border-ink/10 bg-cream px-3.5 text-sm capitalize text-ink-soft"
            />
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(30,121,238,0.75)] transition hover:bg-[#1468d6] disabled:opacity-60"
            >
              {savingProfile ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Simpan Profil
            </button>
          </div>
        </form>
      </section>

      {/* Keamanan & Password */}
      <section className="rounded-3xl border border-ink/10 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-butter text-ink">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-ink">Keamanan &amp; Password</h2>
            <p className="text-xs text-ink-soft">
              Ganti password secara berkala untuk menjaga keamanan akun.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
          {passwordError && (
            <div className="rounded-xl border border-coral/40 bg-peach px-3.5 py-2.5 text-xs font-medium text-ink">
              {passwordError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-ink">Password Lama</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm text-ink outline-none focus:border-blue focus:bg-white"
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
              className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm text-ink outline-none focus:border-blue focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              Konfirmasi Password Baru
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm text-ink outline-none focus:border-blue focus:bg-white"
            />
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-xs font-semibold text-white transition hover:bg-ink/90 disabled:opacity-60"
            >
              {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Perbarui Password
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
