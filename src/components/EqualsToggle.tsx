"use client";

import React from "react";

interface EqualsToggleProps {
  isOpen: boolean;
  onClick: () => void;
  postCount?: number;
}

/**
 * Tombol sidebar berbentuk tanda sama dengan (=) yang membuka Bar Blog Editor.js.
 */
export function EqualsToggle({ isOpen, onClick, postCount }: EqualsToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-label={isOpen ? "Tutup sidebar blog" : "Buka sidebar blog (=)"}
      title={isOpen ? "Tutup Sidebar Blog" : "Buka Bar Blog (Editor.js)"}
      className="group relative inline-flex items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] shadow-sm transition-all duration-200 hover:border-emerald-500/60 hover:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
    >
      {/* Ikon tanda sama dengan (=) yang beranimasi menjadi (×) saat terbuka */}
      <span className="relative flex h-4 w-5 flex-col items-center justify-center">
        <span
          className={`block h-[2px] w-5 rounded-full bg-current transition-all duration-300 ease-out ${
            isOpen
              ? "translate-y-[1px] rotate-45 bg-emerald-400"
              : "-translate-y-[3px] group-hover:w-5"
          }`}
        />
        <span
          className={`block h-[2px] w-5 rounded-full bg-current transition-all duration-300 ease-out ${
            isOpen
              ? "-translate-y-[1px] -rotate-45 bg-emerald-400"
              : "translate-y-[3px] group-hover:bg-emerald-400"
          }`}
        />
      </span>

      <span className="hidden sm:inline-block tracking-tight text-xs font-semibold uppercase text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
        Blog
      </span>

      {typeof postCount === "number" && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] px-1.5 font-mono text-[11px] font-semibold text-emerald-400">
          {postCount}
        </span>
      )}
    </button>
  );
}
