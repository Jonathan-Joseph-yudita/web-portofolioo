"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Download,
  Edit3,
  Eye,
  FileText,
  Maximize2,
  Minimize2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { BlogPost, EditorJsData } from "@/types/blog";
import { EditorJsInstance } from "@/components/EditorJsInstance";
import { BlogBlockRenderer } from "@/components/BlogBlockRenderer";

interface BlogSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  posts: BlogPost[];
  onUpdatePosts: (nextPosts: BlogPost[]) => void;
  initialPostId?: string | null;
}

type SidebarView = "list" | "read" | "edit";

function formatIndoDate(date: Date): string {
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function estimateReadTime(data: EditorJsData): string {
  const words = (data?.blocks ?? [])
    .map((b) => JSON.stringify(b.data ?? {}))
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 160));
  return `${minutes} mnt baca`;
}

function deriveExcerpt(data: EditorJsData): string {
  const firstParagraph = (data?.blocks ?? []).find(
    (b) => b.type === "paragraph" && typeof b.data?.text === "string" && b.data.text.trim().length > 0
  );
  if (!firstParagraph) return "Catatan baru ditulis menggunakan Editor.js.";
  const plain = String(firstParagraph.data.text).replace(/<[^>]*>/g, "");
  return plain.length > 130 ? `${plain.slice(0, 127)}...` : plain;
}

export function BlogSidebar({
  isOpen,
  onClose,
  posts,
  onUpdatePosts,
  initialPostId,
}: BlogSidebarProps) {
  const [view, setView] = useState<SidebarView>("list");
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Draft state for Editor.js editing
  const [draftTitle, setDraftTitle] = useState("");
  const [draftExcerpt, setDraftExcerpt] = useState("");
  const [draftTags, setDraftTags] = useState("");
  const [draftStatus, setDraftStatus] = useState<"published" | "draft">("published");
  const [draftContent, setDraftContent] = useState<EditorJsData>({ blocks: [] });
  const [editorSessionKey, setEditorSessionKey] = useState("init");
  const [savedToast, setSavedToast] = useState(false);

  // Sync if parent opens sidebar directly to a specific post
  useEffect(() => {
    if (isOpen && initialPostId) {
      const exists = posts.some((p) => p.id === initialPostId);
      if (exists) {
        setActivePostId(initialPostId);
        setView("read");
      }
    }
  }, [isOpen, initialPostId, posts]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const activePost = useMemo(
    () => posts.find((p) => p.id === activePostId) ?? null,
    [posts, activePostId]
  );

  function openRead(post: BlogPost) {
    setActivePostId(post.id);
    setView("read");
  }

  function openEdit(post: BlogPost) {
    setActivePostId(post.id);
    setDraftTitle(post.title);
    setDraftExcerpt(post.excerpt);
    setDraftTags(post.tags.join(", "));
    setDraftStatus(post.status);
    setDraftContent(post.content);
    setEditorSessionKey(`${post.id}-${Date.now()}`);
    setView("edit");
  }

  function createNewPost() {
    const id = `artikel-${Date.now()}`;
    const today = formatIndoDate(new Date());
    const newPost: BlogPost = {
      id,
      title: "Judul Artikel Baru",
      excerpt: "Ringkasan singkat artikel Anda.",
      tags: ["Catatan", "Editor.js"],
      publishedAt: today,
      updatedAt: today,
      readTime: "1 mnt baca",
      status: "draft",
      content: {
        time: Date.now(),
        blocks: [
          {
            type: "header",
            data: { text: "Mulai Menulis di Sini", level: 2 },
          },
          {
            type: "paragraph",
            data: {
              text: "Gunakan tombol + di sebelah kiri atau ketik langsung untuk menambahkan blok paragraf, kode, kutipan, daftar, maupun tabel.",
            },
          },
        ],
      },
    };

    onUpdatePosts([newPost, ...posts]);
    openEdit(newPost);
  }

  function saveDraft(targetView?: SidebarView) {
    if (!activePostId) return;
    const cleanTitle = draftTitle.trim() || "Artikel Tanpa Judul";
    const parsedTags = draftTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const nextExcerpt = draftExcerpt.trim() || deriveExcerpt(draftContent);
    const updatedAt = formatIndoDate(new Date());

    const nextPosts = posts.map((post) =>
      post.id === activePostId
        ? {
            ...post,
            title: cleanTitle,
            excerpt: nextExcerpt,
            tags: parsedTags.length > 0 ? parsedTags : ["Umum"],
            status: draftStatus,
            updatedAt,
            readTime: estimateReadTime(draftContent),
            content: draftContent,
          }
        : post
    );

    onUpdatePosts(nextPosts);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
    if (targetView) {
      setView(targetView);
    }
  }

  function deletePost(id: string) {
    const nextPosts = posts.filter((p) => p.id !== id);
    onUpdatePosts(nextPosts);
    if (activePostId === id) {
      setActivePostId(null);
      setView("list");
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(posts, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "blog-editorjs-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Sidebar Bar Blog Editor.js">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer Panel */}
      <aside
        className={`relative z-10 flex h-full w-full flex-col border-l border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl transition-all duration-300 ${
          isExpanded ? "max-w-4xl" : "max-w-xl"
        }`}
      >
        {/* Top Header of = Sidebar */}
        <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex items-center gap-3">
            {/* Simbol = (Tanda Sama Dengan) sebagai penanda identitas Bar Blog */}
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-[var(--accent-soft)]">
              <div className="flex flex-col gap-[4px]">
                <span className="block h-[2px] w-4 rounded-full bg-emerald-400" />
                <span className="block h-[2px] w-4 rounded-full bg-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--text-primary)]">
                  Bar Blog
                </h2>
                <span className="rounded-full border border-emerald-500/30 bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                  Editor.js
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Tulis, sunting, dan baca catatan langsung di sidebar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              title={isExpanded ? "Perkecil sidebar" : "Perluas lebar Editor.js"}
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-red-500/40 hover:text-red-400 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {/* VIEW 1: LIST ARTIKEL (BAR BLOG) */}
          {view === "list" && (
            <div className="space-y-5">
              {/* Header Bar + New Article */}
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-medium text-[var(--text-secondary)]">
                  Daftar Artikel ({posts.length})
                </div>
                <button
                  type="button"
                  onClick={createNewPost}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Artikel Baru
                </button>
              </div>

              {/* Blog Post Cards */}
              {posts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center">
                  <FileText className="mx-auto mb-2 h-8 w-8 text-[var(--text-muted)]" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Belum ada artikel
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Klik tombol &ldquo;Artikel Baru&rdquo; di atas untuk mulai menulis dengan Editor.js.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {posts.map((post) => (
                    <article
                      key={post.id}
                      className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition hover:border-emerald-500/40"
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono font-semibold ${
                              post.status === "published"
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-amber-500/15 text-amber-400"
                            }`}
                          >
                            {post.status === "published" ? "Terbit" : "Draf"}
                          </span>
                          <span>{post.updatedAt}</span>
                          <span>•</span>
                          <span>{post.readTime}</span>
                        </div>
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          {post.content?.blocks?.length ?? 0} blok
                        </span>
                      </div>

                      <h3
                        onClick={() => openRead(post)}
                        className="cursor-pointer font-[family-name:var(--font-display)] text-base font-bold text-[var(--text-primary)] transition group-hover:text-emerald-400"
                      >
                        {post.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {post.excerpt}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                        <div className="flex flex-wrap gap-1.5">
                          {post.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-[var(--bg-primary)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openRead(post)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Baca
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(post)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-emerald-400 transition hover:bg-emerald-500/25 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Editor.js
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePost(post.id)}
                            aria-label={`Hapus ${post.title}`}
                            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] transition hover:border-red-500/40 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: READ MODE */}
          {view === "read" && activePost && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setView("list")}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Bar Blog
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(activePost)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit dengan Editor.js
                </button>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                    {activePost.status === "published" ? "Terbit" : "Draf"}
                  </span>
                  <span>{activePost.updatedAt}</span>
                  <span>•</span>
                  <span>{activePost.readTime}</span>
                </div>

                <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug tracking-tight text-[var(--text-primary)]">
                  {activePost.title}
                </h1>

                <div className="mt-3 flex flex-wrap gap-1.5 pb-4 border-b border-[var(--border-subtle)]">
                  {activePost.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[var(--bg-primary)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-5">
                  <BlogBlockRenderer data={activePost.content} />
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: EDITOR.JS STUDIO */}
          {view === "edit" && activePost && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setView("list")}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Daftar Blog
                </button>

                <div className="flex items-center gap-2">
                  {savedToast && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400">
                      <Check className="h-3.5 w-3.5" />
                      Tersimpan
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => saveDraft("read")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-emerald-500/50 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Pratinjau
                  </button>
                  <button
                    type="button"
                    onClick={() => saveDraft()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Simpan
                  </button>
                </div>
              </div>

              {/* Meta Inputs */}
              <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
                <div>
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Judul Artikel
                  </label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="Tulis judul artikel..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2 font-[family-name:var(--font-display)] text-base font-bold text-[var(--text-primary)] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      Tag (pisahkan koma)
                    </label>
                    <input
                      type="text"
                      value={draftTags}
                      onChange={(e) => setDraftTags(e.target.value)}
                      placeholder="Vercel, Next.js, Editor.js"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      Status
                    </label>
                    <select
                      value={draftStatus}
                      onChange={(e) => setDraftStatus(e.target.value as "published" | "draft")}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500/60 focus:outline-none"
                    >
                      <option value="published">Terbit</option>
                      <option value="draft">Draf</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Ringkasan Singkat
                  </label>
                  <input
                    type="text"
                    value={draftExcerpt}
                    onChange={(e) => setDraftExcerpt(e.target.value)}
                    placeholder="Opsional — otomatis diambil dari paragraf pertama jika kosong"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
              </div>

              {/* Editor.js Canvas */}
              <div>
                <div className="mb-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>Konten Blok (Editor.js)</span>
                  <span className="font-mono">Klik + atau tekan Tab untuk menambah blok</span>
                </div>
                <EditorJsInstance
                  editorKey={editorSessionKey}
                  initialData={draftContent}
                  onChange={setDraftContent}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-5 py-3 text-xs text-[var(--text-muted)]">
          <span>Disimpan otomatis secara lokal di browser</span>
          {posts.length > 0 && (
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Ekspor JSON
            </button>
          )}
        </footer>
      </aside>
    </div>
  );
}
