"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FileEdit,
  LayoutTemplate,
  Loader2,
  LogOut,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { ArticleEditorModal } from "@/components/admin/ArticleEditorModal";
import { UsersSection } from "@/components/admin/UsersSection";
import { SettingsSection } from "@/components/admin/SettingsSection";
import { LandingContentSection } from "@/components/admin/LandingContentSection";
import { CATEGORIES, formatDate, type Article, type CategoryKey } from "@/lib/articles";
import type { LandingContent } from "@/lib/landing-content";
import type { AdminUserRecord } from "@/lib/users-db";
import { cn } from "@/lib/utils";

type AdminTab = "berita" | "landing" | "users" | "pengaturan";

interface AdminInfo {
  id: number;
  name: string;
  username: string;
  role: string;
}

interface AdminDashboardProps {
  initialArticles: Article[];
  initialUsers: AdminUserRecord[];
  initialLandingContent: LandingContent;
  admin: AdminInfo;
}

export function AdminDashboard({
  initialArticles,
  initialUsers,
  initialLandingContent,
  admin: initialAdmin,
}: AdminDashboardProps) {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminInfo>(initialAdmin);
  const [activeTab, setActiveTab] = useState<AdminTab>("berita");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarVisible, setDesktopSidebarVisible] = useState(true);

  // Articles state
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryKey | "semua">("semua");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Users state
  const [users, setUsers] = useState<AdminUserRecord[]>(initialUsers);
  const [createUserSignal, setCreateUserSignal] = useState(0);

  // Shared UI state
  const [toast, setToast] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3500);
  }

  const stats = useMemo(() => {
    const total = articles.length;
    const published = articles.filter((a) => a.published !== false).length;
    const draft = total - published;
    return { total, published, draft };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter(
      (a) =>
        (categoryFilter === "semua" || a.category === categoryFilter) &&
        (!q ||
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.slug.toLowerCase().includes(q))
    );
  }, [articles, query, categoryFilter]);

  function openCreateArticle() {
    setEditingArticle(null);
    setEditorOpen(true);
  }

  function openEditArticle(article: Article) {
    setEditingArticle(article);
    setEditorOpen(true);
  }

  function handleArticleSaved(saved: Article, isNew: boolean) {
    setArticles((prev) => {
      if (isNew) return [saved, ...prev];
      return prev.map((a) => (a.id === saved.id ? saved : a));
    });
    setEditorOpen(false);
    setEditingArticle(null);
    showToast(isNew ? "Berita baru berhasil diunggah." : "Perubahan berita berhasil disimpan.");
    router.refresh();
  }

  async function handleDeleteArticle(article: Article) {
    if (!article.id) return;
    const confirmed = window.confirm(
      `Hapus berita "${article.title}"? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    setDeletingId(article.id);
    try {
      const res = await fetch(`/api/admin/articles/${article.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setArticles((prev) => prev.filter((a) => a.id !== article.id));
        showToast("Berita berhasil dihapus.");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Gagal menghapus berita.");
      }
    } catch {
      alert("Gagal terhubung ke server.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const navItems: { key: AdminTab; label: string; icon: typeof Newspaper; badge?: number }[] = [
    { key: "berita", label: "Berita & Artikel", icon: Newspaper, badge: stats.total },
    { key: "landing", label: "Konten Website", icon: LayoutTemplate, badge: 8 },
    { key: "users", label: "Manajemen User", icon: Users, badge: users.length },
    { key: "pengaturan", label: "Pengaturan", icon: Settings },
  ];

  const tabMeta: Record<AdminTab, { title: string; subtitle: string }> = {
    berita: {
      title: "Berita & Artikel",
      subtitle: "Upload, edit, dan publikasikan berita langsung ke database PostgreSQL.",
    },
    landing: {
      title: "Konten Website",
      subtitle:
        "Edit Logo Website, Portofolio, Layanan, Cara Kerja, Kenapa Elevore, Harga, Testimoni, dan FAQ.",
    },
    users: {
      title: "Manajemen User",
      subtitle: "Kelola akun admin dan editor yang memiliki akses ke dashboard.",
    },
    pengaturan: {
      title: "Pengaturan",
      subtitle: "Atur logo website, profil akun, dan keamanan password Anda.",
    },
  };

  function handleSelectTab(tab: AdminTab) {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-ink/10 bg-white transition-transform duration-200",
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
          desktopSidebarVisible ? "lg:translate-x-0" : "lg:-translate-x-full"
        )}
      >
        {/* Sidebar Header with Elevore Logo */}
        <div className="flex h-16 items-center justify-between border-b border-ink/10 px-5">
          <div className="flex items-center gap-2">
            <Logo href="/admin" />
            <span className="rounded-md bg-yellow px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
              Admin
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Tutup sidebar"
            className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft hover:bg-cream hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDesktopSidebarVisible(false)}
            title="Sembunyikan sidebar"
            aria-label="Sembunyikan sidebar"
            className="hidden h-8 w-8 place-items-center rounded-lg text-ink-soft hover:bg-cream hover:text-ink lg:grid"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Menu Admin" className="flex-1 space-y-1.5 overflow-y-auto p-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
            Menu Utama
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectTab(item.key)}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition",
                  active
                    ? "bg-ink text-white shadow-xs"
                    : "text-ink-soft hover:bg-cream hover:text-ink"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className={cn("h-4 w-4", active ? "text-yellow" : "text-ink-soft")} />
                  {item.label}
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-bold",
                      active ? "bg-white/15 text-white" : "bg-cream text-ink-soft"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
              Pintasan
            </p>
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-cream hover:text-blue"
            >
              <ExternalLink className="h-4 w-4" />
              Beranda Website
            </Link>
            <Link
              href="/artikel"
              target="_blank"
              className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-cream hover:text-blue"
            >
              <ExternalLink className="h-4 w-4" />
              Halaman Artikel
            </Link>
          </div>
        </nav>

        {/* Sidebar Footer: Logged-in User + Logout */}
        <div className="border-t border-ink/10 p-4">
          <div className="rounded-2xl bg-cream/80 p-3">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue text-xs font-bold uppercase text-white">
                {admin.name.slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-ink">{admin.name}</p>
                <p className="truncate font-mono text-[11px] text-ink-soft">@{admin.username}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-ink text-xs font-semibold text-white transition hover:bg-coral hover:text-ink disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={cn(
          "transition-[padding] duration-200",
          desktopSidebarVisible ? "lg:pl-64" : "lg:pl-0"
        )}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Mobile menu toggle */}
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Buka menu"
                className="grid h-10 w-10 place-items-center rounded-xl border border-ink/15 bg-white text-ink lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Desktop sidebar show/hide toggle */}
              <button
                type="button"
                onClick={() => setDesktopSidebarVisible((v) => !v)}
                title={desktopSidebarVisible ? "Sembunyikan sidebar" : "Tampilkan sidebar"}
                aria-label={desktopSidebarVisible ? "Sembunyikan sidebar" : "Tampilkan sidebar"}
                className="hidden h-9 w-9 place-items-center rounded-xl border border-ink/15 bg-white text-ink transition hover:border-blue hover:text-blue lg:grid"
              >
                {desktopSidebarVisible ? (
                  <PanelLeftClose className="h-4 w-4" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" />
                )}
              </button>

              {/* Show Logo in header on mobile OR when desktop sidebar is hidden */}
              <div className={cn(desktopSidebarVisible ? "lg:hidden" : "block")}>
                <Logo href="/admin" />
              </div>

              <div className="hidden lg:block">
                <h1 className="text-base font-extrabold tracking-tight text-ink">
                  {tabMeta[activeTab].title}
                </h1>
                <p className="text-xs text-ink-soft">{tabMeta[activeTab].subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeTab === "berita" && (
                <button
                  type="button"
                  onClick={openCreateArticle}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(30,121,238,0.75)] transition hover:bg-[#1468d6]"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Upload Berita Baru</span>
                  <span className="sm:hidden">Upload</span>
                </button>
              )}
              {activeTab === "users" && (
                <button
                  type="button"
                  onClick={() => setCreateUserSignal((n) => n + 1)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(30,121,238,0.75)] transition hover:bg-[#1468d6]"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Tambah User</span>
                  <span className="sm:hidden">User</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {/* Mobile Section Heading */}
          <div className="mb-6 lg:hidden">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
              {tabMeta[activeTab].title}
            </h1>
            <p className="mt-0.5 text-xs text-ink-soft">{tabMeta[activeTab].subtitle}</p>
          </div>

          {/* Toast */}
          {toast && (
            <div
              role="status"
              className="mb-6 flex items-center gap-2 rounded-2xl border border-teal/40 bg-mint px-4 py-3 text-sm font-semibold text-ink"
            >
              <CheckCircle2 className="h-4 w-4 text-teal" />
              {toast}
            </div>
          )}

          {/* TAB 1: BERITA & ARTIKEL */}
          {activeTab === "berita" && (
            <div>
              {/* Stats */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex items-center gap-4 rounded-3xl border border-ink/10 bg-white p-5 shadow-xs">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-sky text-blue">
                    <Newspaper className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-soft">Total Berita</p>
                    <p className="text-2xl font-extrabold text-ink">{stats.total}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-3xl border border-ink/10 bg-white p-5 shadow-xs">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-mint text-teal">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-soft">Terbit (Publik)</p>
                    <p className="text-2xl font-extrabold text-ink">{stats.published}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-3xl border border-ink/10 bg-white p-5 shadow-xs">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-butter text-ink">
                    <FileEdit className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-soft">Draft</p>
                    <p className="text-2xl font-extrabold text-ink">{stats.draft}</p>
                  </div>
                </div>
              </div>

              {/* Search & Filter */}
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <label className="relative w-full sm:w-64">
                  <span className="sr-only">Cari berita</span>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari judul atau slug..."
                    className="h-10 w-full rounded-full border-[1.5px] border-ink/20 bg-white pl-10 pr-4 text-sm text-ink outline-none focus:border-blue"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setCategoryFilter("semua")}
                  className={cn(
                    "h-9 rounded-full border-[1.5px] px-4 text-xs font-semibold transition",
                    categoryFilter === "semua"
                      ? "border-ink bg-ink text-white"
                      : "border-ink/20 bg-white text-ink hover:bg-ink/5"
                  )}
                >
                  Semua
                </button>

                {(Object.keys(CATEGORIES) as CategoryKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategoryFilter(key)}
                    className={cn(
                      "h-9 rounded-full border-[1.5px] px-4 text-xs font-semibold transition",
                      categoryFilter === key
                        ? "border-ink bg-ink text-white"
                        : "border-ink/20 bg-white text-ink hover:bg-ink/5"
                    )}
                  >
                    {CATEGORIES[key].label}
                  </button>
                ))}
              </div>

              {/* Articles List */}
              <div className="mt-5 space-y-3">
                {filteredArticles.length === 0 ? (
                  <div className="rounded-3xl border-2 border-dashed border-ink/15 bg-white/60 px-6 py-14 text-center">
                    <p className="font-semibold text-ink">Belum ada berita yang cocok.</p>
                    <button
                      type="button"
                      onClick={openCreateArticle}
                      className="mt-3 text-sm font-semibold text-blue hover:underline"
                    >
                      + Upload berita pertama
                    </button>
                  </div>
                ) : (
                  filteredArticles.map((article) => {
                    const cat = CATEGORIES[article.category] ?? CATEGORIES.berita;
                    const isPublished = article.published !== false;

                    return (
                      <div
                        key={article.id ?? article.slug}
                        className="flex flex-col gap-4 rounded-3xl border border-ink/10 bg-white p-5 shadow-xs transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          {article.coverImage && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={article.coverImage}
                              alt={article.title}
                              className="hidden h-16 w-24 shrink-0 rounded-2xl object-cover sm:block"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                  cat.pill
                                )}
                              >
                                {cat.label}
                              </span>
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                  isPublished ? "bg-mint text-ink" : "bg-butter text-ink-soft"
                                )}
                              >
                                {isPublished ? "Terbit" : "Draft"}
                              </span>
                              <span className="text-xs text-ink-soft">
                                {formatDate(article.date)}
                              </span>
                            </div>

                            <h2 className="mt-2 truncate text-base font-bold text-ink">
                              {article.title}
                            </h2>
                            <p className="mt-0.5 line-clamp-1 text-xs text-ink-soft">
                              {article.excerpt}
                            </p>
                            <p className="mt-1 font-mono text-[11px] text-ink-soft/80">
                              /artikel/{article.slug}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {isPublished && (
                            <Link
                              href={`/artikel/${article.slug}`}
                              target="_blank"
                              title="Lihat di website"
                              className="inline-flex h-9 items-center gap-1 rounded-xl border border-ink/15 px-3 text-xs font-semibold text-ink transition hover:border-blue hover:text-blue"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Lihat</span>
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => openEditArticle(article)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-3 text-xs font-semibold text-ink transition hover:bg-yellow/50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={deletingId === article.id}
                            onClick={() => handleDeleteArticle(article)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-coral/30 bg-peach/60 px-3 text-xs font-semibold text-ink transition hover:bg-coral hover:text-white disabled:opacity-50"
                          >
                            {deletingId === article.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                            Hapus
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: KONTEN WEBSITE */}
          {activeTab === "landing" && (
            <LandingContentSection
              initialContent={initialLandingContent}
              onToast={showToast}
            />
          )}

          {/* TAB 3: MANAJEMEN USER */}
          {activeTab === "users" && (
            <UsersSection
              users={users}
              currentUserId={admin.id}
              onUsersChange={setUsers}
              onCurrentUserUpdated={(updated) => setAdmin((prev) => ({ ...prev, ...updated }))}
              onToast={showToast}
              createSignal={createUserSignal}
            />
          )}

          {/* TAB 4: PENGATURAN */}
          {activeTab === "pengaturan" && (
            <SettingsSection
              admin={admin}
              onProfileUpdated={(updated) => {
                setAdmin((prev) => ({ ...prev, ...updated }));
                setUsers((prev) =>
                  prev.map((u) => (u.id === admin.id ? { ...u, ...updated } : u))
                );
              }}
              onToast={showToast}
            />
          )}
        </div>
      </div>

      {editorOpen && (
        <ArticleEditorModal
          article={editingArticle}
          onClose={() => {
            setEditorOpen(false);
            setEditingArticle(null);
          }}
          onSaved={handleArticleSaved}
        />
      )}
    </div>
  );
}
