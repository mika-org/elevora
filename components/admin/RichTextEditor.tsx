"use client";

import { useRef, useState } from "react";
import { useEditor, EditorContent, Node, mergeAttributes, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from "lucide-react";
import { uploadAdminImage } from "@/lib/client-upload";
import { cn } from "@/lib/utils";

const ArticleImageExtension = Node.create({
  name: "image",
  group: "block",
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "img[src]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["img", mergeAttributes(HTMLAttributes)];
  },
});

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  onUploadingChange?: (uploading: boolean) => void;
  onError?: (message: string) => void;
}

function ToolbarBtn({
  active,
  disabled,
  onClick,
  title,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-lg text-xs font-semibold transition",
        active
          ? "bg-ink text-white"
          : "text-ink-soft hover:bg-cream hover:text-ink disabled:opacity-35"
      )}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Tulis isi berita atau artikel di sini...",
  onUploadingChange,
  onError,
}: RichTextEditorProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [uploadingInline, setUploadingInline] = useState(false);

  async function insertImageFile(file: File, targetEditor: Editor | null) {
    if (!targetEditor) return;
    setUploadingInline(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadAdminImage(file, { maxDimension: 1600 });
      targetEditor
        .chain()
        .focus()
        .insertContent({
          type: "image",
          attrs: { src: url, alt: file.name.replace(/\.[^.]+$/, "") },
        })
        .run();
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploadingInline(false);
      onUploadingChange?.(false);
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
      }),
      ArticleImageExtension,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          "article-prose min-h-[240px] max-h-[420px] overflow-y-auto px-4 py-3.5 text-sm text-ink outline-none",
      },
      handleDrop(_view, event) {
        const file = event.dataTransfer?.files?.[0];
        if (file && file.type.startsWith("image/")) {
          event.preventDefault();
          void insertImageFile(file, editor);
          return true;
        }
        return false;
      },
      handlePaste(_view, event) {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of Array.from(items)) {
          if (item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) {
              event.preventDefault();
              void insertImageFile(file, editor);
              return true;
            }
          }
        }
        return false;
      },
    },
    onUpdate({ editor: current }) {
      onChange(current.getHTML());
    },
  });

  if (!editor) {
    return (
      <div className="min-h-[290px] rounded-2xl border-[1.5px] border-ink/15 bg-cream/30 p-4 text-xs text-ink-soft">
        Memuat editor...
      </div>
    );
  }

  function setLink() {
    if (!editor) return;
    const prevUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Masukkan URL tautan (https://...)", prevUrl || "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  return (
    <div className="overflow-hidden rounded-2xl border-[1.5px] border-ink/15 bg-white focus-within:border-blue focus-within:ring-2 focus-within:ring-blue/20">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 border-b border-ink/10 bg-cream/60 px-2.5 py-2">
        <ToolbarBtn
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="Subjudul (H2)"
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          title="Subjudul Kecil (H3)"
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-ink/10" />

        <ToolbarBtn
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Tebal (Bold)"
        >
          <Bold className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Miring (Italic)"
        >
          <Italic className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Garis Bawah (Underline)"
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Coret (Strikethrough)"
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-ink/10" />

        <ToolbarBtn
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Daftar Poin"
        >
          <List className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Daftar Bernomor"
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Kutipan (Blockquote)"
        >
          <Quote className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Garis Pemisah"
        >
          <Minus className="h-4 w-4" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-ink/10" />

        <ToolbarBtn active={editor.isActive("link")} onClick={setLink} title="Tambah Tautan">
          <Link2 className="h-4 w-4" />
        </ToolbarBtn>
        {editor.isActive("link") && (
          <ToolbarBtn
            onClick={() => editor.chain().focus().unsetLink().run()}
            title="Hapus Tautan"
          >
            <Unlink className="h-4 w-4" />
          </ToolbarBtn>
        )}

        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void insertImageFile(file, editor);
            if (imageInputRef.current) imageInputRef.current.value = "";
          }}
          className="hidden"
        />
        <ToolbarBtn
          disabled={uploadingInline}
          onClick={() => imageInputRef.current?.click()}
          title="Sisipkan Foto ke Isi Berita"
        >
          {uploadingInline ? (
            <Loader2 className="h-4 w-4 animate-spin text-blue" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
        </ToolbarBtn>

        <div className="ml-auto flex items-center gap-0.5">
          <ToolbarBtn
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
            title="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
            title="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </ToolbarBtn>
        </div>
      </div>

      {/* Editor Surface */}
      <EditorContent editor={editor} />
    </div>
  );
}
