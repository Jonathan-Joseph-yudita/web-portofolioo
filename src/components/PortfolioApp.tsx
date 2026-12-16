"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { profile, skillGroups, experience, education } from "@/data/cv";
import { initialBlogPosts } from "@/data/initialPosts";
import type { BlogPost } from "@/types/blog";
import { EqualsToggle } from "@/components/EqualsToggle";
import { BlogSidebar } from "@/components/BlogSidebar";
import { FocusSelector } from "@/components/FocusSelector";

// Kunci lama dipertahankan agar tulisan yang sudah tersimpan tidak hilang.
const STORAGE_KEY = "portfolio-blog-posts-v2";

const selectedWorks = [
  {
    no: "01",
    category: "IT Governance & Risk",
    title: "IT Risk Management",
    description: skillGroups[0].description,
    metadata: "Risk Assessment · Risk Mitigation · IT Governance",
  },
  {
    no: "02",
    category: "Information Security",
    title: "Information Security Analysis",
    description: skillGroups[1].description,
    metadata: "Security Management · Security Evaluation · Security Awareness",
  },
  {
    no: "03",
    category: "Business Intelligence",
    title: "Business Intelligence Dashboard",
    description: skillGroups[2].description,
    metadata: "Data Analysis · Data Visualization · Decision Support",
  },
];

function Section({
  no,
  title,
  id,
  children,
}: {
  no?: string;
  title: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="grid gap-4 border-t border-[var(--border-subtle)] py-10 md:grid-cols-[180px_1fr] md:gap-10">
      <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
        {no && <span className="mr-2 text-[var(--accent)]">{no}</span>}
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}

export function PortfolioApp() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [initialPostId, setInitialPostId] = useState<string | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>(initialBlogPosts);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as BlogPost[];
        if (Array.isArray(parsed)) setPosts(parsed);
      }
    } catch {
      // Abaikan galat penyimpanan
    }
  }, []);

  function updatePosts(next: BlogPost[]) {
    setPosts(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan galat kuota
    }
  }

  function openBlog(postId?: string) {
    setInitialPostId(postId ?? null);
    setSidebarOpen(true);
  }

  const published = useMemo(() => posts.filter((p) => p.status === "published").slice(0, 4), [posts]);

  let n = 0;
  const no = () => String(++n).padStart(2, "0");
  const contactLinks = [
    {
      label: "Email",
      href: `mailto:${profile.email}`,
      external: false,
      icon: (
        <svg
          aria-hidden="true"
          className="h-7 w-7"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
          viewBox="0 0 24 24"
        >
          <rect height="13" rx="2" width="17.5" x="3.25" y="5.5" />
          <path d="m4.5 7 7.5 5.5L19.5 7" />
        </svg>
      ),
    },
    {
      label: "LinkedIn",
      href: profile.linkedin,
      external: true,
      icon: (
        <svg aria-hidden="true" className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.95v5.66H9.34V9h3.41v1.56h.05c.47-.89 1.63-1.83 3.36-1.83 3.59 0 4.25 2.36 4.25 5.42v6.3ZM5.32 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.1 20.45H3.54V9H7.1v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.44c.98 0 1.79-.77 1.79-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
        </svg>
      ),
    },
    {
      label: "GitHub",
      href: profile.github,
      external: true,
      icon: (
        <svg aria-hidden="true" className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24">
          <path
            clipRule="evenodd"
            d="M12 2C6.48 2 2 6.58 2 12.22c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1.01.07 1.54 1.07 1.54 1.07.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.55-1.14-4.55-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05.8-.23 1.66-.35 2.52-.36.86.01 1.72.13 2.52.36 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.76 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.38-.01 2.49-.01 2.83 0 .26.18.59.69.48A10.23 10.23 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z"
            fillRule="evenodd"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-3">
          <a href="#" className="font-[family-name:var(--font-display)] text-lg">
            {profile.name}
          </a>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden items-center gap-2 rounded-full border border-[var(--border-strong)] px-3.5 py-2 text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] sm:inline-flex cursor-pointer"
            >
              <Download className="h-4 w-4" /> PDF
            </button>
            <EqualsToggle
              isOpen={sidebarOpen}
              onClick={() => {
                setInitialPostId(null);
                setSidebarOpen((v) => !v);
              }}
              postCount={posts.length}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pb-16">
        <div className="py-16 sm:py-24">
          <h1
            className="mt-5 text-5xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-7xl"
            style={{ fontFamily: '"Familjen Grotesk", var(--font-sans), sans-serif' }}
          >
            {profile.name}
          </h1>
          <p className="mt-3 font-[family-name:var(--font-display)] text-2xl italic text-[var(--text-secondary)] sm:text-3xl">
            {profile.role}
          </p>
          <div id="profil" className="mt-8 max-w-2xl border-t border-[var(--border-subtle)] pt-6">
            {profile.summary.map((t) => (
              <p
                key={t}
                className="font-[family-name:var(--font-sans)] text-sm leading-7 text-[var(--text-secondary)] sm:text-base"
              >
                {t}
              </p>
            ))}
          </div>
        </div>

        <section
          id="keahlian"
          aria-labelledby="focus-heading"
          className="border-t border-[var(--border-subtle)] py-8 sm:py-10"
        >
          <div className="grid gap-7 md:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] md:items-center md:gap-12">
            <div className="max-w-3xl">
              <h2
                id="focus-heading"
                className="font-[family-name:var(--font-display)] text-3xl leading-tight sm:text-4xl"
              >
                Focus areas.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
                Exploring the intersection of technology, security, risk, and data.
              </p>
            </div>
            <FocusSelector />
          </div>
          <div className="my-6 border-t border-[var(--border-subtle)]" aria-hidden="true" />
          <div className="grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {skillGroups.map((group, index) => (
              <article key={group.group} className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-5xl leading-none text-[var(--accent)] sm:text-6xl">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl leading-snug text-[var(--text-primary)]">
                  {group.group}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                  {group.description}
                </p>
                <ul className="mt-5 list-none space-y-2 border-t border-[var(--border-subtle)] pt-4 text-sm leading-6 text-[var(--text-secondary)]">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-10 font-mono text-[10px] tracking-[0.16em] text-[var(--text-muted)]">
            CURRENTLY LEARNING &amp; EXPLORING
          </p>
        </section>

        <section
          id="selected-works"
          aria-labelledby="selected-works-heading"
          className="border-t border-[var(--border-subtle)] py-8 sm:py-10"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="selected-works-heading"
              className="font-[family-name:var(--font-display)] text-3xl leading-tight sm:text-4xl"
            >
              selected works.
            </h2>
            <p className="max-w-md text-sm leading-6 text-[var(--text-secondary)] sm:text-right">
              A selection of projects across risk, security, and business intelligence.
            </p>
          </div>
          <div className="mt-7 space-y-3">
            {selectedWorks.map((work) => (
              <article
                key={work.no}
                tabIndex={0}
                className="selected-work-card group grid grid-cols-[2rem_minmax(0,1fr)_1.25rem] items-start gap-x-3 gap-y-2.5 p-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_1.25rem] sm:gap-x-4 sm:p-5 md:grid-cols-[3rem_minmax(0,1fr)_minmax(12rem,0.8fr)_1.25rem] md:items-center md:gap-x-6"
              >
                <span className="row-span-2 pt-0.5 font-mono text-xs tracking-wide text-[var(--accent)] md:row-span-1">
                  {work.no}
                </span>
                <div className="min-w-0 md:col-start-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors duration-[400ms] group-hover:text-[var(--accent)] group-focus-visible:text-[var(--accent)] motion-reduce:transition-none">
                    {work.category}
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-medium leading-snug text-[var(--text-primary)] transition-colors duration-[400ms] group-hover:text-[var(--accent)] group-focus-visible:text-[var(--accent)] motion-reduce:transition-none">
                    {work.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                    {work.description}
                  </p>
                </div>
                <p className="col-start-2 row-start-2 font-mono text-[10px] leading-5 tracking-wide text-[var(--text-muted)] md:col-start-3 md:row-start-1">
                  {work.metadata}
                </p>
                <ArrowUpRight
                  aria-hidden="true"
                  className="col-start-3 row-start-1 mt-1 h-4 w-4 justify-self-end text-[var(--text-muted)] transition-[color,translate] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)] group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:text-[var(--accent)] motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:transition-none md:col-start-4 md:row-start-1 md:mt-0"
                />
              </article>
            ))}
          </div>
        </section>

        {experience.length > 0 && (
          <Section id="pengalaman" no={no()} title="Experience">
            <div className="space-y-8">
              {experience.map((e) => (
                <div key={e.period + e.role}>
                  <p className="font-mono text-xs text-[var(--text-muted)]">{e.period}</p>
                  <h3 className="mt-1 font-medium">
                    {e.role}, {e.org}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[var(--text-secondary)]">
                    {e.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        )}

        {education.length > 0 && (
          <Section id="pendidikan" no={no()} title="Education">
            <div className="space-y-5">
              {education.map((e) => (
                <div key={e.period + e.school}>
                  <p className="font-mono text-xs text-[var(--text-muted)]">{e.period}</p>
                  <h3 className="mt-1 font-medium">{e.school}</h3>
                  <p className="text-[var(--text-secondary)]">{e.program}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        <Section id="blog" title="Blog">
          {published.length === 0 ? (
            <p className="text-sm leading-7 text-[var(--text-secondary)]">
              Notes and ideas currently in development.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {published.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => openBlog(p.id)}
                    className="group flex w-full items-baseline justify-between gap-4 py-3 text-left cursor-pointer"
                  >
                    <span className="transition group-hover:text-[var(--accent)]">{p.title}</span>
                    <span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">{p.readTime}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => openBlog()}
            className="no-print mt-4 inline-flex items-center gap-1.5 text-sm text-[var(--accent)] cursor-pointer"
          >
            Visit the blog <ArrowUpRight className="h-4 w-4" />
          </button>
        </Section>

        <section
          id="kontak"
          aria-label="Contact links"
          className="border-t border-[var(--border-subtle)] py-10 sm:py-12"
        >
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            {contactLinks.map((contact) => (
              <a
                key={contact.label}
                href={contact.href}
                aria-label={contact.label}
                target={contact.external ? "_blank" : undefined}
                rel={contact.external ? "noopener noreferrer" : undefined}
                className="group relative flex h-16 w-16 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:border-[color-mix(in_srgb,var(--accent)_35%,transparent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]"
              >
                {contact.icon}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[10px] leading-none text-[var(--text-primary)] opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                >
                  {contact.label}
                </span>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-4xl border-t border-[var(--border-subtle)] px-5 py-5 text-center font-mono text-[10px] tracking-wide text-[var(--text-muted)]">
        Jonathan Joseph Yudita Tampubolon · 2026
      </footer>

      <div className="no-print">
        <BlogSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          posts={posts}
          onUpdatePosts={updatePosts}
          initialPostId={initialPostId}
        />
      </div>
    </div>
  );
}
