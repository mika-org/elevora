"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, User } from "lucide-react";
import { Logo } from "@/components/shared/Logo";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("from") || "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Login gagal. Periksa kembali username dan password.");
        setLoading(false);
        return;
      }

      const safeTarget = redirectTo.startsWith("/admin") ? redirectTo : "/admin";
      router.push(safeTarget);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <div className="dot-grid flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft transition hover:text-blue"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Web
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white p-7 shadow-[0_18px_45px_-22px_rgba(27,31,58,0.35)] sm:p-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Masuk ke Dashboard Admin
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Kelola dan publikasikan berita atau artikel Elevore.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-coral/40 bg-peach px-4 py-3 text-xs font-medium text-ink"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="block text-xs font-semibold text-ink">
                Username
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="h-11 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 pl-10 pr-4 text-sm text-ink outline-none transition focus:border-blue focus:bg-white focus:ring-2 focus:ring-blue/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-ink">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 pl-10 pr-11 text-sm text-ink outline-none transition focus:border-blue focus:bg-white focus:ring-2 focus:ring-blue/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                  className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-soft hover:bg-ink/5 hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(30,121,238,0.8)] transition hover:-translate-y-0.5 hover:bg-[#1468d6] disabled:pointer-events-none disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Masuk"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
