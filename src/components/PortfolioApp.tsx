"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Moon,
  Send,
  Sparkles,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { experiences, portfolioProfile, projects, type Project } from "@/data/portfolio";
import { initialBlogPosts } from "@/data/initialPosts";
import type { BlogPost } from "@/types/blog";
import { EqualsToggle } from "@/components/EqualsToggle";
import { BlogSidebar } from "@/components/BlogSidebar";

const STORAGE_KEY = "portfolio-blog-posts-v2";
const THEME_KEY = "portfolio-theme-v1";

export function PortfolioApp() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [initialSidebarPostId, setInitialSidebarPostId] = useState<string | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>(initialBlogPosts);
  const [isLight, setIsLight] = useState(false);

  // Project filter & modal
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  // Contact form
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [contactFeedback, setContactFeedback] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Hydrate blog posts & theme from localStorage
  useEffect(() => {
    try {
      const savedPosts = localStorage.getItem(STORAGE_KEY);
      if (savedPosts) {
        const parsed = JSON.parse(savedPosts) as BlogPost[];
        if (Array.isArray(parsed)) {
          setPosts(parsed);
        }
      }
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "light") {
        setIsLight(true);
        document.documentElement.classList.add("light");
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function updatePosts(nextPosts: BlogPost[]) {
    setPosts(nextPosts);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPosts));
    } catch {
      // Ignore quota errors
    }
  }

  function toggleTheme() {
    const next = !isLight;
    setIsLight(next);
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "light" : "dark");
    } catch {
      // Ignore storage errors
    }
  }

  function openSidebarWithPost(postId?: string) {
    setInitialSidebarPostId(postId ?? null);
    setSidebarOpen(true);
  }

  function copyEmail() {
    navigator.clipboard.writeText(portfolioProfile.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setContactStatus("sending");
    setContactFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          message: contactMessage,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setContactStatus("error");
        setContactFeedback(json.error ?? "Gagal mengirim pesan.");
        return;
      }
      setContactStatus("sent");
      setContactFeedback(json.message ?? "Pesan terkirim!");
      setContactName("");
      setContactEmail("");
      setContactMessage("");
    } catch {
      setContactStatus("error");
      setContactFeedback("Terjadi gangguan jaringan. Silakan coba lagi.");
    }
  }

  const categories = ["Semua", "Web App", "UI/UX", "Open Source"];
  const filteredProjects = useMemo(() => {
    if (selectedCategory === "Semua") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const publishedPosts = useMemo(
    () => posts.filter((p) => p.status === "published").slice(0, 3),
    [posts]
  );

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern opacity-45" />
      <div className="pointer-events-none fixed -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />

      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a
            href="#"
            className="flex items-center gap-2.5 font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--text-primary)]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-mono text-xs font-bold text-slate-950">
              ▲
            </span>
            <span>{portfolioProfile.brand}</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]">
            <a href="#tentang" className="transition hover:text-[var(--text-primary)]">
              Tentang
            </a>
            <a href="#proyek" className="transition hover:text-[var(--text-primary)]">
              Proyek
            </a>
            <a href="#pengalaman" className="transition hover:text-[var(--text-primary)]">
              Pengalaman
            </a>
            <a href="#kontak" className="transition hover:text-[var(--text-primary)]">
              Kontak
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? "Aktifkan mode gelap" : "Aktifkan mode terang"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Tombol Sidebar Tanda Sama Dengan (=) */}
            <EqualsToggle
              isOpen={sidebarOpen}
              onClick={() => {
                setInitialSidebarPostId(null);
                setSidebarOpen((v) => !v);
              }}
              postCount={posts.length}
            />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* HERO SECTION */}
        <section className="py-16 sm:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-medium text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {portfolioProfile.availability}
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.12] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[54px]">
                {portfolioProfile.headline}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                Halo, saya <strong className="text-[var(--text-primary)]">{portfolioProfile.name}</strong> —{" "}
                {portfolioProfile.role}. {portfolioProfile.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#proyek"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Lihat Portofolio
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={() => openSidebarWithPost()}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:border-emerald-500/50 hover:bg-[var(--bg-card)] cursor-pointer"
                >
                  <span className="flex flex-col gap-[3px]">
                    <span className="block h-[2px] w-3.5 rounded-full bg-emerald-400" />
                    <span className="block h-[2px] w-3.5 rounded-full bg-emerald-400" />
                  </span>
                  Buka Bar Blog (Editor.js)
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--border-subtle)] max-w-lg">
                {portfolioProfile.stats.map((item) => (
                  <div key={item.label}>
                    <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                      {item.value}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-muted)]">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Hero Showcase Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    vercel.app / blog (=)
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <Sparkles className="h-3.5 w-3.5" />
                      Catatan Terbaru di Sidebar (=)
                    </span>
                    <button
                      type="button"
                      onClick={() => openSidebarWithPost()}
                      className="text-xs font-medium text-[var(--text-secondary)] hover:text-emerald-400 cursor-pointer"
                    >
                      Semua ({posts.length}) →
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {publishedPosts.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 p-5 text-center">
                        <p className="text-xs font-medium text-[var(--text-primary)]">
                          Bar Blog masih kosong
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                          Buka sidebar <strong className="font-mono text-emerald-400">=</strong> untuk mulai menulis artikel pertama dengan Editor.js.
                        </p>
                      </div>
                    ) : (
                      publishedPosts.map((post) => (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => openSidebarWithPost(post.id)}
                          className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 text-left transition hover:border-emerald-500/40 cursor-pointer"
                        >
                          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                            <span>{post.publishedAt}</span>
                            <span className="font-mono">{post.readTime}</span>
                          </div>
                          <div className="mt-1 font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--text-primary)] line-clamp-1">
                            {post.title}
                          </div>
                          <div className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-1">
                            {post.excerpt}
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-dashed border-[var(--border-strong)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                    <span className="flex items-center gap-2">
                      <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                      Klik ikon <strong className="font-mono text-emerald-400">=</strong> untuk menulis
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">Editor.js</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT & SKILLS */}
        <section id="tentang" className="py-16 border-t border-[var(--border-subtle)]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono text-xs uppercase tracking-widest text-emerald-400">
                01 / Tentang & Minat
              </span>
              <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
                Desain visual yang kuat untuk mendukung pertumbuhan bisnis.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Saya percaya tampilan visual bukan sekadar estetika, tetapi jembatan penting untuk
                membangun kepercayaan, menyampaikan nilai merek, dan mendorong keputusan bisnis yang tepat.
              </p>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-1">
                <MapPin className="h-4 w-4 text-emerald-400" />
                {portfolioProfile.location}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {portfolioProfile.skills.map((group) => (
                <div
                  key={group.group}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
                >
                  <div className="mb-3 flex items-center gap-2 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--text-primary)]">
                    <Layers className="h-4 w-4 text-emerald-400" />
                    {group.group}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section id="proyek" className="py-16 border-t border-[var(--border-subtle)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-emerald-400">
                02 / Portofolio Karya
              </span>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
                Proyek Pilihan
              </h2>
            </div>

            {projects.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                        active
                          ? "bg-emerald-500 text-slate-950"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/60 p-10 text-center">
              <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
                Belum ada proyek yang ditampilkan
              </p>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Karya desain visual dan proyek bisnis akan segera ditambahkan di bagian ini.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  onClick={() => setActiveProject(project)}
                  className="group relative cursor-pointer overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition hover:border-emerald-500/40"
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${project.accent} opacity-50 transition group-hover:opacity-90`}
                  />
                  <div className="relative z-10 flex h-full flex-col justify-between space-y-5">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/90 px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                          {project.category}
                        </span>
                        <span className="font-mono text-[var(--text-muted)]">{project.year}</span>
                      </div>

                      <h3 className="mt-4 flex items-center justify-between font-[family-name:var(--font-display)] text-xl font-bold text-[var(--text-primary)] group-hover:text-emerald-400 transition-colors">
                        {project.title}
                        <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* EXPERIENCE TIMELINE */}
        <section id="pengalaman" className="py-16 border-t border-[var(--border-subtle)]">
          <div className="mb-8">
            <span className="font-mono text-xs uppercase tracking-widest text-emerald-400">
              03 / Rekam Jejak
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
              Pengalaman
            </h2>
          </div>

          {experiences.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/60 p-10 text-center">
              <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
                Belum ada pengalaman yang ditambahkan
              </p>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Riwayat pengalaman dan kolaborasi akan segera diperbarui di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div
                  key={`${exp.company}-${exp.period}`}
                  className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 md:grid-cols-12"
                >
                  <div className="md:col-span-3">
                    <div className="font-mono text-xs font-semibold text-emerald-400">{exp.period}</div>
                    <div className="mt-1 text-xs text-[var(--text-muted)]">{exp.location}</div>
                  </div>
                  <div className="md:col-span-9 space-y-2">
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--text-primary)]">
                      {exp.role} <span className="font-normal text-[var(--text-secondary)]">· {exp.company}</span>
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {exp.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {exp.stack.map((item) => (
                        <span
                          key={item}
                          className="rounded-md bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CONTACT SECTION */}
        <section id="kontak" className="py-16 border-t border-[var(--border-subtle)]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <span className="font-mono text-xs uppercase tracking-widest text-emerald-400">
                04 / Mari Berkolaborasi
              </span>
              <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
                Punya ide produk atau proyek menarik?
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Kirim pesan langsung melalui formulir yang terhubung dengan Vercel API Route, atau
                salin alamat email saya untuk berdiskusi lebih lanjut.
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-emerald-500/50 cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      Email Disalin!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-emerald-400" />
                      {portfolioProfile.email}
                    </>
                  )}
                </button>

                <a
                  href={portfolioProfile.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <Github className="h-4 w-4" />
                </a>
                <a
                  href={portfolioProfile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
                <a
                  href={`mailto:${portfolioProfile.email}`}
                  aria-label="Email"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Budi Santoso"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="budi@perusahaan.com"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Pesan / Detail Proyek
                </label>
                <textarea
                  rows={4}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Ceritakan kebutuhan website atau produk Anda..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-500/60 focus:outline-none"
                />
              </div>

              {contactFeedback && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                    contactStatus === "sent"
                      ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                      : "border border-red-500/30 bg-red-500/15 text-red-400"
                  }`}
                >
                  {contactFeedback}
                </div>
              )}

              <button
                type="submit"
                disabled={contactStatus === "sending"}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {contactStatus === "sending" ? "Mengirim..." : "Kirim Pesan"}
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[var(--border-subtle)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6">
          <span>
            © {new Date().getFullYear()} {portfolioProfile.name}. Ditenagai Next.js, Vercel & Editor.js.
          </span>
          <button
            type="button"
            onClick={() => openSidebarWithPost()}
            className="inline-flex items-center gap-2 font-medium text-[var(--text-secondary)] hover:text-emerald-400 transition cursor-pointer"
          >
            <Code2 className="h-3.5 w-3.5" />
            Buka Sidebar Blog (=)
          </button>
        </div>
      </footer>

      {/* Project Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setActiveProject(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full border border-emerald-500/30 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                  {activeProject.category} · {activeProject.year}
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)]">
                  {activeProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              {activeProject.description}
            </p>

            <div className="mt-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Sorotan Utama
              </div>
              <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                {activeProject.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {activeProject.tech.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-5">
              <a
                href={activeProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Demo
              </a>
              <a
                href={activeProject.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-emerald-500/50"
              >
                <Github className="h-3.5 w-3.5" />
                Source Code
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Equals-Sign (=) Blog Sidebar with Editor.js */}
      <BlogSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        posts={posts}
        onUpdatePosts={updatePosts}
        initialPostId={initialSidebarPostId}
      />
    </div>
  );
}
