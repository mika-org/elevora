"use client";

import { useState, useRef } from "react";
import { X, Upload, Loader2, CheckCircle2 } from "lucide-react";
import {
  CATEGORIES,
  type Article,
  type ArticleBlock,
  type CategoryKey,
} from "@/lib/articles";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { uploadAdminImage } from "@/lib/client-upload";
import { cn } from "@/lib/utils";

interface ArticleEditorModalProps {
  article: Article | null;
  onClose: () => void;
  onSaved: (saved: Article, isNew: boolean) => void;
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function blocksToInitialHtml(blocks?: ArticleBlock[]): string {
  if (!blocks || blocks.length === 0) return "";
  return blocks
    .map((block) => {
      if (block.type === "html") return block.html;
      if (block.type === "h2") return `<h2>${escapeHtml(block.text)}</h2>`;
      if (block.type === "ul") {
        const items = block.items.map((item) => `<li><p>${escapeHtml(item)}</p></li>`).join("");
        return `<ul>${items}</ul>`;
      }
      return `<p>${escapeHtml(block.text)}</p>`;
    })
    .join("");
}

const CATEGORY_OPTIONS = Object.entries(CATEGORIES) as [
  CategoryKey,
  (typeof CATEGORIES)[CategoryKey],
][];

export function ArticleEditorModal({
  article,
  onClose,
  onSaved,
}: ArticleEditorModalProps) {
  const isEdit = Boolean(article?.id);
  const today = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(article?.slug));
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [category, setCategory] = useState<CategoryKey>(article?.category ?? "berita");
  const [date, setDate] = useState(article?.date ?? today);
  const [coverImage, setCoverImage] = useState(article?.coverImage ?? "");
  const [published, setPublished] = useState(article?.published ?? true);
  const [htmlContent, setHtmlContent] = useState<string>(() =>
    blocksToInitialHtml(article?.body)
  );

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const anyUploading = uploadingCover || uploadingInline;

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(toSlug(val));
    }
  }

  async function uploadCoverFile(file: File) {
    setError(null);
    setUploadingCover(true);

    try {
      const url = await uploadAdminImage(file, { maxDimension: 1600 });
      setCoverImage(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah foto berita.");
    } finally {
      setUploadingCover(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadCoverFile(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (anyUploading) {
      setError("Mohon tunggu hingga proses upload foto selesai.");
      return;
    }

    const plainText = htmlContent.replace(/<[^>]+>/g, "").trim();
    const hasInlineImage = /<img\b[^>]*\bsrc\s*=/i.test(htmlContent);

    if (!title.trim() || !excerpt.trim()) {
      setError("Judul dan ringkasan wajib diisi.");
      return;
    }

    if (!plainText && !hasInlineImage) {
      setError("Isi berita tidak boleh kosong.");
      return;
    }

    setSaving(true);
    try {
      const endpoint = isEdit
        ? `/api/admin/articles/${article!.id}`
        : "/api/admin/articles";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim() || toSlug(title),
          excerpt: excerpt.trim(),
          category,
          date,
          coverImage: coverImage.trim() || null,
          published,
          body: [{ type: "html", html: htmlContent }],
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan berita.");
        setSaving(false);
        return;
      }

      onSaved(data.article, !isEdit);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/50 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-title"
    >
      <div className="my-4 w-full max-w-3xl overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 bg-cream px-6 py-4">
          <div>
            <h2 id="editor-title" className="text-lg font-extrabold text-ink">
              {isEdit ? "Edit Berita" : "Upload Berita Baru"}
            </h2>
            <p className="text-xs text-ink-soft">
              Berita beserta fotonya disimpan langsung ke database &amp; tampil di halaman /artikel.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor"
            className="grid h-9 w-9 place-items-center rounded-xl text-ink-soft transition hover:bg-ink/5 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-coral/40 bg-peach px-4 py-3 text-xs font-medium text-ink"
            >
              {error}
            </div>
          )}

          {/* Judul & Slug */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">Judul Berita *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Contoh: Elevore Luncurkan Program Digitalisasi UMKM 2026"
                className="mt-1.5 h-11 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm text-ink outline-none focus:border-blue focus:bg-white focus:ring-2 focus:ring-blue/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Slug URL</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(e.target.value);
                }}
                placeholder="otomatis-dari-judul"
                className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 font-mono text-xs text-ink outline-none focus:border-blue focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Tanggal</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3.5 text-sm text-ink outline-none focus:border-blue focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryKey)}
                className="mt-1.5 h-10 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 px-3 text-sm text-ink outline-none focus:border-blue focus:bg-white"
              >
                {CATEGORY_OPTIONS.map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Status Publikasi</label>
              <div className="mt-1.5 flex h-10 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPublished(true)}
                  className={cn(
                    "h-10 flex-1 rounded-xl border-[1.5px] text-xs font-semibold transition",
                    published
                      ? "border-teal bg-mint text-ink"
                      : "border-ink/15 bg-white text-ink-soft hover:bg-cream"
                  )}
                >
                  Terbit (Publik)
                </button>
                <button
                  type="button"
                  onClick={() => setPublished(false)}
                  className={cn(
                    "h-10 flex-1 rounded-xl border-[1.5px] text-xs font-semibold transition",
                    !published
                      ? "border-yellow bg-butter text-ink"
                      : "border-ink/15 bg-white text-ink-soft hover:bg-cream"
                  )}
                >
                  Draft
                </button>
              </div>
            </div>
          </div>

          {/* Ringkasan */}
          <div>
            <label className="block text-xs font-semibold text-ink">Ringkasan / Excerpt *</label>
            <textarea
              required
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan singkat 1-2 kalimat yang muncul di kartu berita..."
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-ink/15 bg-cream/30 p-3 text-sm text-ink outline-none focus:border-blue focus:bg-white focus:ring-2 focus:ring-blue/20"
            />
          </div>

          {/* Foto / Gambar Cover */}
          <div>
            <label className="block text-xs font-semibold text-ink">
              Foto Berita / Gambar Cover
            </label>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith("image/")) {
                  void uploadCoverFile(file);
                }
              }}
              className="mt-1.5 rounded-2xl border-[1.5px] border-dashed border-ink/20 bg-cream/30 p-3"
            >
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="Upload foto di samping atau tempel URL gambar (https://...)"
                  className="h-10 flex-1 rounded-xl border-[1.5px] border-ink/15 bg-white px-3.5 text-xs text-ink outline-none focus:border-blue"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-ink/15 bg-cream px-4 text-xs font-semibold text-ink transition hover:bg-yellow/40 disabled:opacity-60"
                >
                  {uploadingCover ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Mengunggah...
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      {coverImage ? "Ganti Foto" : "Upload Foto"}
                    </>
                  )}
                </button>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="inline-flex h-10 items-center justify-center rounded-xl border-[1.5px] border-coral/30 bg-white px-3 text-xs font-semibold text-coral transition hover:bg-peach"
                  >
                    Hapus
                  </button>
                )}
              </div>

              {coverImage ? (
                <div className="mt-3 flex items-center gap-3 rounded-2xl border border-teal/30 bg-mint/40 p-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt="Preview foto berita"
                    className="h-16 w-28 rounded-xl bg-white object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-xs font-semibold text-ink">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal" />
                      Foto Berita Siap Disimpan
                    </p>
                    <p className="truncate font-mono text-[11px] text-ink-soft">{coverImage}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-ink-soft">
                  Tarik &amp; lepas file foto ke area ini atau klik tombol Upload Foto (JPG, PNG, WebP, GIF).
                </p>
              )}
            </div>
          </div>

          {/* Rich Text Editor */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Isi Konten Berita *
            </label>
            <RichTextEditor
              value={htmlContent}
              onChange={setHtmlContent}
              onUploadingChange={setUploadingInline}
              onError={setError}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-ink/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-ink/15 px-4 text-xs font-semibold text-ink transition hover:bg-cream"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || anyUploading}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue px-5 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(30,121,238,0.75)] transition hover:bg-[#1468d6] disabled:opacity-60"
            >
              {anyUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengunggah Foto...
                </>
              ) : saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : isEdit ? (
                "Simpan Perubahan"
              ) : (
                "Upload Berita"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
