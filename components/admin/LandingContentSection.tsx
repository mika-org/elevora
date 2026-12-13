"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { useBranding } from "@/app/providers";
import { Logo } from "@/components/shared/Logo";
import { uploadAdminImage } from "@/lib/client-upload";
import {
  BRAND_COLOR_OPTIONS,
  DEFAULT_LANDING_CONTENT,
  type BrandColor,
  type LandingContent,
  type LandingSectionKey,
  type ServiceIllustrationKey,
} from "@/lib/landing-content";
import { cn } from "@/lib/utils";

interface LandingContentSectionProps {
  initialContent: LandingContent;
  onToast: (message: string) => void;
}

const SECTION_TABS: { key: LandingSectionKey; label: string }[] = [
  { key: "branding", label: "Logo & Branding" },
  { key: "portfolio", label: "Portofolio kami" },
  { key: "services", label: "Yang bisa kami buat" },
  { key: "howItWorks", label: "Cara kerjanya gampang" },
  { key: "whyUs", label: "Kenapa Elevore" },
  { key: "pricing", label: "Harga" },
  { key: "testimonials", label: "Kata mereka" },
  { key: "faq", label: "Pertanyaan yang sering muncul" },
];

const ILLUSTRATION_OPTIONS: { key: ServiceIllustrationKey; label: string }[] = [
  { key: "shop", label: "Toko Online" },
  { key: "website", label: "Website Usaha" },
  { key: "orders", label: "Sistem Pesanan" },
  { key: "stock", label: "Pencatatan Stok" },
  { key: "dashboard", label: "Dashboard Laporan" },
  { key: "automation", label: "Otomasi" },
];

function moveItem<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

export function LandingContentSection({
  initialContent,
  onToast,
}: LandingContentSectionProps) {
  const router = useRouter();
  const { setBranding } = useBranding();
  const [content, setContent] = useState<LandingContent>(initialContent);
  const [activeKey, setActiveKey] = useState<LandingSectionKey>("branding");
  const [saving, setSaving] = useState(false);
  const [uploadingBrandLogo, setUploadingBrandLogo] = useState(false);
  const [uploadingPortfolioIdx, setUploadingPortfolioIdx] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleBrandLogoUpload(file: File) {
    setError(null);
    setUploadingBrandLogo(true);
    try {
      const url = await uploadAdminImage(file, {
        maxDimension: 1200,
        trimTransparent: true,
        preservePng: true,
      });
      setContent((prev) => ({
        ...prev,
        branding: { ...prev.branding, logoUrl: url },
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah logo.");
    } finally {
      setUploadingBrandLogo(false);
    }
  }

  async function handlePortfolioLogoUpload(idx: number, file: File) {
    setError(null);
    setUploadingPortfolioIdx(idx);
    try {
      const url = await uploadAdminImage(file, {
        maxDimension: 512,
        trimTransparent: true,
        preservePng: true,
      });
      setContent((prev) => ({
        ...prev,
        portfolio: {
          ...prev.portfolio,
          items: prev.portfolio.items.map((it, i) =>
            i === idx ? { ...it, logo: url } : it
          ),
        },
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah logo klien.");
    } finally {
      setUploadingPortfolioIdx(null);
    }
  }

  async function saveSection(key: LandingSectionKey) {
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/sections/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: content[key] }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Gagal menyimpan perubahan.");
      } else {
        if (key === "branding" && json.data) {
          setBranding(json.data);
        }
        const label = SECTION_TABS.find((t) => t.key === key)?.label ?? key;
        onToast(`Section "${label}" berhasil disimpan & langsung tayang di website.`);
        router.refresh();
      }
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  function resetToDefault(key: LandingSectionKey) {
    const label = SECTION_TABS.find((t) => t.key === key)?.label ?? key;
    if (!window.confirm(`Kembalikan konten "${label}" ke teks bawaan? (Klik Simpan untuk menerapkan)`)) {
      return;
    }
    setContent((prev) => ({ ...prev, [key]: DEFAULT_LANDING_CONTENT[key] }));
  }

  return (
    <div className="space-y-6">
      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTION_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveKey(tab.key);
              setError(null);
            }}
            className={cn(
              "h-9 rounded-full border-[1.5px] px-4 text-xs font-semibold transition",
              activeKey === tab.key
                ? "border-ink bg-ink text-white"
                : "border-ink/15 bg-white text-ink hover:bg-ink/5"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-coral/40 bg-peach px-4 py-3 text-xs font-medium text-ink">
          {error}
        </div>
      )}

      {/* Editor Card */}
      <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-xs">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-ink">
              {SECTION_TABS.find((t) => t.key === activeKey)?.label}
            </h2>
            <p className="text-xs text-ink-soft">
              Edit konten di bawah lalu klik Simpan Perubahan untuk memperbarui halaman utama.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => resetToDefault(activeKey)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-3 text-xs font-semibold text-ink transition hover:bg-yellow/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Default
            </button>
            <button
              type="button"
              disabled={saving || uploadingBrandLogo || uploadingPortfolioIdx !== null}
              onClick={() => saveSection(activeKey)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(30,121,238,0.75)] transition hover:bg-[#1468d6] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Simpan Perubahan
            </button>
          </div>
        </div>

        {/* 0. LOGO & BRANDING */}
        {activeKey === "branding" && (
          <div className="space-y-6">
            <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-ink">
                    Upload Logo Website
                  </label>
                  <p className="mt-0.5 text-[11px] text-ink-soft">
                    Mendukung PNG transparan, SVG, WebP, atau JPG. Setelah upload, klik Simpan Perubahan di kanan atas.
                  </p>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file && file.type.startsWith("image/")) {
                        void handleBrandLogoUpload(file);
                      }
                    }}
                    className="mt-2 rounded-2xl border-[1.5px] border-dashed border-ink/20 bg-cream/30 p-3.5"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={content.branding.logoUrl}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            branding: { ...prev.branding, logoUrl: e.target.value },
                          }))
                        }
                        placeholder="/logo.png atau upload file logo"
                        className="h-10 flex-1 rounded-xl border border-ink/15 bg-white px-3.5 text-xs text-ink outline-none focus:border-blue"
                      />
                      <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-4 text-xs font-semibold text-ink transition hover:bg-yellow/40">
                        <input
                          type="file"
                          accept="image/png,image/svg+xml,image/webp,image/jpeg,image/gif"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void handleBrandLogoUpload(file);
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                        {uploadingBrandLogo ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Mengunggah...
                          </>
                        ) : (
                          <>
                            <Upload className="h-3.5 w-3.5" />
                            Upload Logo Baru
                          </>
                        )}
                      </label>
                    </div>

                    {content.branding.logoUrl !== "/logo.png" && (
                      <button
                        type="button"
                        onClick={() =>
                          setContent((prev) => ({
                            ...prev,
                            branding: {
                              ...prev.branding,
                              logoUrl: "/logo.png",
                              showBrandText: false,
                            },
                          }))
                        }
                        className="mt-2.5 text-xs font-semibold text-blue hover:underline"
                      >
                        Gunakan kembali logo bawaan (/logo.png)
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink">Nama Brand</label>
                  <input
                    type="text"
                    value={content.branding.brandName}
                    onChange={(e) =>
                      setContent((prev) => ({
                        ...prev,
                        branding: { ...prev.branding, brandName: e.target.value },
                      }))
                    }
                    placeholder="elevore"
                    className="mt-1.5 h-10 w-full rounded-xl border border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
                  />
                </div>

                {content.branding.logoUrl !== "/logo.png" && (
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-ink/10 bg-cream/40 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={content.branding.showBrandText}
                      onChange={(e) =>
                        setContent((prev) => ({
                          ...prev,
                          branding: {
                            ...prev.branding,
                            showBrandText: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 rounded accent-blue"
                    />
                    <span className="text-xs font-semibold text-ink">
                      Tampilkan teks nama brand di samping gambar logo (aktifkan jika logo hanya berupa ikon tanpa tulisan)
                    </span>
                  </label>
                )}
              </div>

              {/* Live Preview */}
              <div className="space-y-3 rounded-2xl border border-ink/10 bg-cream/50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                  <ImageIcon className="h-4 w-4 text-blue" />
                  Preview Tampilan Logo
                </p>

                <div className="rounded-2xl border border-ink/10 bg-cream p-4">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
                    Navbar &amp; Header
                  </span>
                  <div className="mt-2.5 flex items-center justify-between">
                    <Logo href="#" brandingOverride={content.branding} />
                    <span className="rounded-lg bg-blue px-3 py-1.5 text-[11px] font-medium text-white">
                      Ngobrol Yuk
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-ink/10 bg-cream p-4">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
                    Footer Landing Page
                  </span>
                  <div className="mt-2.5">
                    <Logo href="#" variant="stacked" brandingOverride={content.branding} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 1. PORTOFOLIO KAMI */}
        {activeKey === "portfolio" && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-ink">Subjudul Section</label>
              <textarea
                rows={2}
                value={content.portfolio.subtitle}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    portfolio: { ...prev.portfolio, subtitle: e.target.value },
                  }))
                }
                className="mt-1.5 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 p-3 text-sm outline-none focus:border-blue focus:bg-white"
              />
            </div>

            <div className="space-y-4">
              {content.portfolio.items.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-ink/10 bg-cream/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">Klien #{idx + 1}</span>
                    <ItemControls
                      index={idx}
                      total={content.portfolio.items.length}
                      onMove={(dir) =>
                        setContent((prev) => ({
                          ...prev,
                          portfolio: {
                            ...prev.portfolio,
                            items: moveItem(prev.portfolio.items, idx, dir),
                          },
                        }))
                      }
                      onRemove={() =>
                        setContent((prev) => ({
                          ...prev,
                          portfolio: {
                            ...prev.portfolio,
                            items: prev.portfolio.items.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Nama Klien
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            portfolio: {
                              ...prev.portfolio,
                              items: prev.portfolio.items.map((it, i) =>
                                i === idx ? { ...it, name: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Warna Kartu
                      </label>
                      <ColorSelect
                        value={item.color}
                        onChange={(color) =>
                          setContent((prev) => ({
                            ...prev,
                            portfolio: {
                              ...prev.portfolio,
                              items: prev.portfolio.items.map((it, i) =>
                                i === idx ? { ...it, color } : it
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Logo Klien (Opsional — jika kosong otomatis memakai inisial nama)
                      </label>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        {item.logo && (
                          <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-ink/10 bg-white p-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.logo}
                              alt={item.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <input
                          type="text"
                          value={item.logo ?? ""}
                          onChange={(e) =>
                            setContent((prev) => ({
                              ...prev,
                              portfolio: {
                                ...prev.portfolio,
                                items: prev.portfolio.items.map((it, i) =>
                                  i === idx ? { ...it, logo: e.target.value || null } : it
                                ),
                              },
                            }))
                          }
                          placeholder="Upload logo klien di samping atau kosongkan"
                          className="h-9 min-w-[180px] flex-1 rounded-lg border border-ink/15 bg-white px-3 text-xs outline-none focus:border-blue"
                        />
                        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-3 text-xs font-semibold text-ink transition hover:bg-yellow/40">
                          <input
                            type="file"
                            accept="image/png,image/svg+xml,image/webp,image/jpeg,image/gif"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handlePortfolioLogoUpload(idx, file);
                              e.target.value = "";
                            }}
                            className="hidden"
                          />
                          {uploadingPortfolioIdx === idx ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Upload...
                            </>
                          ) : (
                            <>
                              <Upload className="h-3.5 w-3.5" />
                              Upload Logo
                            </>
                          )}
                        </label>
                        {item.logo && (
                          <button
                            type="button"
                            onClick={() =>
                              setContent((prev) => ({
                                ...prev,
                                portfolio: {
                                  ...prev.portfolio,
                                  items: prev.portfolio.items.map((it, i) =>
                                    i === idx ? { ...it, logo: null } : it
                                  ),
                                },
                              }))
                            }
                            className="h-9 rounded-lg border border-coral/30 bg-white px-2.5 text-xs font-semibold text-coral hover:bg-peach"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Masalah
                      </label>
                      <input
                        type="text"
                        value={item.problem}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            portfolio: {
                              ...prev.portfolio,
                              items: prev.portfolio.items.map((it, i) =>
                                i === idx ? { ...it, problem: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Solusi
                      </label>
                      <input
                        type="text"
                        value={item.solution}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            portfolio: {
                              ...prev.portfolio,
                              items: prev.portfolio.items.map((it, i) =>
                                i === idx ? { ...it, solution: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">Hasil</label>
                      <input
                        type="text"
                        value={item.result}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            portfolio: {
                              ...prev.portfolio,
                              items: prev.portfolio.items.map((it, i) =>
                                i === idx ? { ...it, result: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm outline-none focus:border-blue"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setContent((prev) => ({
                  ...prev,
                  portfolio: {
                    ...prev.portfolio,
                    items: [
                      ...prev.portfolio.items,
                      {
                        name: "Nama Klien Baru",
                        color: "blue",
                        problem: "",
                        solution: "",
                        result: "",
                      },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-4 py-2 text-xs font-semibold text-ink hover:bg-yellow/40"
            >
              <Plus className="h-4 w-4" /> Tambah Portofolio
            </button>
          </div>
        )}

        {/* 2. YANG BISA KAMI BUAT */}
        {activeKey === "services" && (
          <div className="space-y-5">
            <div className="space-y-4">
              {content.services.items.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-ink/10 bg-cream/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">Layanan #{idx + 1}</span>
                    <ItemControls
                      index={idx}
                      total={content.services.items.length}
                      onMove={(dir) =>
                        setContent((prev) => ({
                          ...prev,
                          services: {
                            ...prev.services,
                            items: moveItem(prev.services.items, idx, dir),
                          },
                        }))
                      }
                      onRemove={() =>
                        setContent((prev) => ({
                          ...prev,
                          services: {
                            ...prev.services,
                            items: prev.services.items.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">Judul</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            services: {
                              ...prev.services,
                              items: prev.services.items.map((it, i) =>
                                i === idx ? { ...it, title: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">Warna</label>
                      <ColorSelect
                        value={item.color}
                        onChange={(color) =>
                          setContent((prev) => ({
                            ...prev,
                            services: {
                              ...prev.services,
                              items: prev.services.items.map((it, i) =>
                                i === idx ? { ...it, color } : it
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Ilustrasi Hover
                      </label>
                      <select
                        value={item.illustration}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            services: {
                              ...prev.services,
                              items: prev.services.items.map((it, i) =>
                                i === idx
                                  ? {
                                      ...it,
                                      illustration: e.target.value as ServiceIllustrationKey,
                                    }
                                  : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-2.5 text-sm outline-none focus:border-blue"
                      >
                        {ILLUSTRATION_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Deskripsi
                      </label>
                      <textarea
                        rows={2}
                        value={item.desc}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            services: {
                              ...prev.services,
                              items: prev.services.items.map((it, i) =>
                                i === idx ? { ...it, desc: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-ink/15 bg-white p-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setContent((prev) => ({
                  ...prev,
                  services: {
                    ...prev.services,
                    items: [
                      ...prev.services.items,
                      {
                        title: "Layanan Baru",
                        desc: "",
                        color: "blue",
                        illustration: "website",
                      },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-4 py-2 text-xs font-semibold text-ink hover:bg-yellow/40"
            >
              <Plus className="h-4 w-4" /> Tambah Layanan
            </button>

            <div className="grid gap-3 border-t border-ink/10 pt-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-ink">Teks Bawah</label>
                <input
                  type="text"
                  value={content.services.footerPrompt}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      services: { ...prev.services, footerPrompt: e.target.value },
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-cream/30 px-3 text-sm outline-none focus:border-blue focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Teks Link</label>
                <input
                  type="text"
                  value={content.services.footerLinkLabel}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      services: { ...prev.services, footerLinkLabel: e.target.value },
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-cream/30 px-3 text-sm outline-none focus:border-blue focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Pesan WhatsApp</label>
                <input
                  type="text"
                  value={content.services.footerWhatsappText}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      services: { ...prev.services, footerWhatsappText: e.target.value },
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-cream/30 px-3 text-sm outline-none focus:border-blue focus:bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* 3. CARA KERJANYA GAMPANG */}
        {activeKey === "howItWorks" && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink">Subjudul</label>
                <input
                  type="text"
                  value={content.howItWorks.subtitle}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      howItWorks: { ...prev.howItWorks, subtitle: e.target.value },
                    }))
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Catatan Kaki</label>
                <input
                  type="text"
                  value={content.howItWorks.footnote}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      howItWorks: { ...prev.howItWorks, footnote: e.target.value },
                    }))
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-4">
              {content.howItWorks.steps.map((step, idx) => (
                <div key={idx} className="rounded-2xl border border-ink/10 bg-cream/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">Langkah #{idx + 1}</span>
                    <ItemControls
                      index={idx}
                      total={content.howItWorks.steps.length}
                      onMove={(dir) =>
                        setContent((prev) => ({
                          ...prev,
                          howItWorks: {
                            ...prev.howItWorks,
                            steps: moveItem(prev.howItWorks.steps, idx, dir),
                          },
                        }))
                      }
                      onRemove={() =>
                        setContent((prev) => ({
                          ...prev,
                          howItWorks: {
                            ...prev.howItWorks,
                            steps: prev.howItWorks.steps.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Judul Langkah
                      </label>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            howItWorks: {
                              ...prev.howItWorks,
                              steps: prev.howItWorks.steps.map((it, i) =>
                                i === idx ? { ...it, title: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Warna Aksen
                      </label>
                      <ColorSelect
                        value={step.color}
                        onChange={(color) =>
                          setContent((prev) => ({
                            ...prev,
                            howItWorks: {
                              ...prev.howItWorks,
                              steps: prev.howItWorks.steps.map((it, i) =>
                                i === idx ? { ...it, color } : it
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Penjelasan
                      </label>
                      <textarea
                        rows={2}
                        value={step.desc}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            howItWorks: {
                              ...prev.howItWorks,
                              steps: prev.howItWorks.steps.map((it, i) =>
                                i === idx ? { ...it, desc: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-ink/15 bg-white p-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setContent((prev) => ({
                  ...prev,
                  howItWorks: {
                    ...prev.howItWorks,
                    steps: [
                      ...prev.howItWorks.steps,
                      { title: "Langkah Baru", desc: "", color: "blue" },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-4 py-2 text-xs font-semibold text-ink hover:bg-yellow/40"
            >
              <Plus className="h-4 w-4" /> Tambah Langkah
            </button>
          </div>
        )}

        {/* 4. KENAPA ELEVORE */}
        {activeKey === "whyUs" && (
          <div className="space-y-5">
            <div className="space-y-4">
              {content.whyUs.items.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-ink/10 bg-cream/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">Keunggulan #{idx + 1}</span>
                    <ItemControls
                      index={idx}
                      total={content.whyUs.items.length}
                      onMove={(dir) =>
                        setContent((prev) => ({
                          ...prev,
                          whyUs: { items: moveItem(prev.whyUs.items, idx, dir) },
                        }))
                      }
                      onRemove={() =>
                        setContent((prev) => ({
                          ...prev,
                          whyUs: { items: prev.whyUs.items.filter((_, i) => i !== idx) },
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">Judul</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            whyUs: {
                              items: prev.whyUs.items.map((it, i) =>
                                i === idx ? { ...it, title: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Warna Kartu
                      </label>
                      <ColorSelect
                        value={item.color}
                        onChange={(color) =>
                          setContent((prev) => ({
                            ...prev,
                            whyUs: {
                              items: prev.whyUs.items.map((it, i) =>
                                i === idx ? { ...it, color } : it
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Deskripsi
                      </label>
                      <textarea
                        rows={2}
                        value={item.desc}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            whyUs: {
                              items: prev.whyUs.items.map((it, i) =>
                                i === idx ? { ...it, desc: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-ink/15 bg-white p-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setContent((prev) => ({
                  ...prev,
                  whyUs: {
                    items: [
                      ...prev.whyUs.items,
                      { title: "Keunggulan Baru", desc: "", color: "yellow" },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-4 py-2 text-xs font-semibold text-ink hover:bg-yellow/40"
            >
              <Plus className="h-4 w-4" /> Tambah Keunggulan
            </button>
          </div>
        )}

        {/* 5. HARGA */}
        {activeKey === "pricing" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">Deskripsi Harga</label>
              <textarea
                rows={2}
                value={content.pricing.description}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    pricing: { ...prev.pricing, description: e.target.value },
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-cream/30 p-3 text-sm outline-none focus:border-blue focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">Teks Harga Utama</label>
              <input
                type="text"
                value={content.pricing.priceText}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    pricing: { ...prev.pricing, priceText: e.target.value },
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-ink/15 bg-cream/30 px-3.5 text-sm font-bold outline-none focus:border-blue focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">Subjudul Tombol CTA</label>
              <input
                type="text"
                value={content.pricing.ctaSubtitle}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    pricing: { ...prev.pricing, ctaSubtitle: e.target.value },
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">Pesan WhatsApp Default</label>
              <input
                type="text"
                value={content.pricing.whatsappText}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    pricing: { ...prev.pricing, whatsappText: e.target.value },
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-ink/15 bg-cream/30 px-3.5 text-sm outline-none focus:border-blue focus:bg-white"
              />
            </div>
          </div>
        )}

        {/* 6. KATA MEREKA */}
        {activeKey === "testimonials" && (
          <div className="space-y-5">
            <div className="space-y-4">
              {content.testimonials.items.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-ink/10 bg-cream/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">Testimoni #{idx + 1}</span>
                    <ItemControls
                      index={idx}
                      total={content.testimonials.items.length}
                      onMove={(dir) =>
                        setContent((prev) => ({
                          ...prev,
                          testimonials: { items: moveItem(prev.testimonials.items, idx, dir) },
                        }))
                      }
                      onRemove={() =>
                        setContent((prev) => ({
                          ...prev,
                          testimonials: {
                            items: prev.testimonials.items.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Nama &amp; Usaha
                      </label>
                      <input
                        type="text"
                        value={item.by}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            testimonials: {
                              items: prev.testimonials.items.map((it, i) =>
                                i === idx ? { ...it, by: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Warna Tanda Kutip
                      </label>
                      <ColorSelect
                        value={item.color}
                        onChange={(color) =>
                          setContent((prev) => ({
                            ...prev,
                            testimonials: {
                              items: prev.testimonials.items.map((it, i) =>
                                i === idx ? { ...it, color } : it
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Kutipan Testimoni
                      </label>
                      <textarea
                        rows={2}
                        value={item.quote}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            testimonials: {
                              items: prev.testimonials.items.map((it, i) =>
                                i === idx ? { ...it, quote: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-ink/15 bg-white p-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setContent((prev) => ({
                  ...prev,
                  testimonials: {
                    items: [
                      ...prev.testimonials.items,
                      { quote: "", by: "Nama Klien, Nama Usaha", color: "blue" },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-4 py-2 text-xs font-semibold text-ink hover:bg-yellow/40"
            >
              <Plus className="h-4 w-4" /> Tambah Testimoni
            </button>
          </div>
        )}

        {/* 7. FAQ */}
        {activeKey === "faq" && (
          <div className="space-y-5">
            <div className="space-y-4">
              {content.faq.items.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-ink/10 bg-cream/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">Pertanyaan #{idx + 1}</span>
                    <ItemControls
                      index={idx}
                      total={content.faq.items.length}
                      onMove={(dir) =>
                        setContent((prev) => ({
                          ...prev,
                          faq: { items: moveItem(prev.faq.items, idx, dir) },
                        }))
                      }
                      onRemove={() =>
                        setContent((prev) => ({
                          ...prev,
                          faq: { items: prev.faq.items.filter((_, i) => i !== idx) },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Pertanyaan
                      </label>
                      <input
                        type="text"
                        value={item.q}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            faq: {
                              items: prev.faq.items.map((it, i) =>
                                i === idx ? { ...it, q: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm font-semibold outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-soft">
                        Jawaban
                      </label>
                      <textarea
                        rows={2}
                        value={item.a}
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            faq: {
                              items: prev.faq.items.map((it, i) =>
                                i === idx ? { ...it, a: e.target.value } : it
                              ),
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-ink/15 bg-white p-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setContent((prev) => ({
                  ...prev,
                  faq: {
                    items: [...prev.faq.items, { q: "Pertanyaan baru?", a: "" }],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-4 py-2 text-xs font-semibold text-ink hover:bg-yellow/40"
            >
              <Plus className="h-4 w-4" /> Tambah Pertanyaan
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ColorSelect({
  value,
  onChange,
}: {
  value: BrandColor;
  onChange: (color: BrandColor) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as BrandColor)}
      className="mt-1 h-9 w-full rounded-lg border border-ink/15 bg-white px-2.5 text-sm outline-none focus:border-blue"
    >
      {BRAND_COLOR_OPTIONS.map((c) => (
        <option key={c.key} value={c.key}>
          {c.label}
        </option>
      ))}
    </select>
  );
}

function ItemControls({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={index === 0}
        title="Pindah ke atas"
        className="grid h-7 w-7 place-items-center rounded-lg text-ink-soft hover:bg-white hover:text-ink disabled:opacity-30"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={index === total - 1}
        title="Pindah ke bawah"
        className="grid h-7 w-7 place-items-center rounded-lg text-ink-soft hover:bg-white hover:text-ink disabled:opacity-30"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        disabled={total <= 1}
        title="Hapus item"
        className="grid h-7 w-7 place-items-center rounded-lg text-coral hover:bg-peach disabled:opacity-30"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
