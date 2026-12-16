"use client";

import React from "react";
import type { EditorJsBlock, EditorJsData } from "@/types/blog";

interface BlogBlockRendererProps {
  data: EditorJsData;
}

type ListItemShape =
  | string
  | {
      content?: string;
      text?: string;
      items?: ListItemShape[];
    };

function renderListItems(items: ListItemShape[], ordered: boolean): React.ReactNode {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag
      className={`${
        ordered ? "list-decimal" : "list-disc"
      } space-y-1.5 pl-5 text-[15px] leading-relaxed text-[var(--text-secondary)]`}
    >
      {items.map((item, idx) => {
        const html =
          typeof item === "string" ? item : item?.content ?? item?.text ?? "";
        const nested = typeof item === "object" && Array.isArray(item?.items) ? item.items : [];
        return (
          <li key={idx}>
            <span dangerouslySetInnerHTML={{ __html: html }} />
            {nested.length > 0 && <div className="mt-1">{renderListItems(nested, ordered)}</div>}
          </li>
        );
      })}
    </Tag>
  );
}

function renderBlock(block: EditorJsBlock, index: number) {
  const key = block.id ?? `block-${index}`;
  const data = block.data ?? {};

  switch (block.type) {
    case "header": {
      const level = Number(data.level ?? 2);
      const text = String(data.text ?? "");
      const sizeClass =
        level === 1
          ? "text-2xl font-bold"
          : level === 2
          ? "text-xl font-bold"
          : level === 3
          ? "text-lg font-semibold"
          : "text-base font-semibold";
      return (
        <h3
          key={key}
          className={`mt-5 mb-2 font-[family-name:var(--font-display)] tracking-tight text-[var(--text-primary)] ${sizeClass}`}
          dangerouslySetInnerHTML={{ __html: text }}
        />
      );
    }

    case "paragraph": {
      const text = String(data.text ?? "");
      if (!text.trim()) return <div key={key} className="h-2" />;
      return (
        <p
          key={key}
          className="text-[15px] leading-7 text-[var(--text-secondary)] [&_a]:text-emerald-400 [&_a]:underline [&_code]:rounded [&_code]:bg-[var(--accent-soft)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-emerald-400 [&_mark]:rounded [&_mark]:bg-amber-400/25 [&_mark]:px-1"
          dangerouslySetInnerHTML={{ __html: text }}
        />
      );
    }

    case "list": {
      const style = String(data.style ?? "unordered");
      const items = Array.isArray(data.items) ? (data.items as ListItemShape[]) : [];
      return (
        <div key={key} className="my-2">
          {renderListItems(items, style === "ordered")}
        </div>
      );
    }

    case "quote": {
      const text = String(data.text ?? "");
      const caption = String(data.caption ?? "");
      return (
        <blockquote
          key={key}
          className="my-4 rounded-r-xl border-l-2 border-emerald-500 bg-[var(--bg-elevated)] px-4 py-3"
        >
          <p
            className="text-[15px] italic leading-relaxed text-[var(--text-primary)]"
            dangerouslySetInnerHTML={{ __html: text }}
          />
          {caption && (
            <footer className="mt-1.5 text-xs font-medium text-[var(--text-muted)]">
              — {caption}
            </footer>
          )}
        </blockquote>
      );
    }

    case "code": {
      const code = String(data.code ?? "");
      return (
        <pre
          key={key}
          className="my-3 overflow-x-auto rounded-xl border border-[var(--border-strong)] bg-[#0d1117] p-4 font-mono text-xs leading-6 text-slate-200"
        >
          <code>{code}</code>
        </pre>
      );
    }

    case "table": {
      const content = Array.isArray(data.content) ? (data.content as string[][]) : [];
      const withHeadings = Boolean(data.withHeadings);
      return (
        <div key={key} className="my-4 overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full border-collapse text-left text-xs">
            <tbody>
              {content.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    withHeadings && rIdx === 0
                      ? "bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)]"
                      : "border-t border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }
                >
                  {Array.isArray(row) &&
                    row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-3 py-2 border-r last:border-r-0 border-[var(--border-subtle)]"
                        dangerouslySetInnerHTML={{ __html: String(cell ?? "") }}
                      />
                    ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "delimiter":
      return (
        <div key={key} className="my-6 flex items-center justify-center gap-2 text-[var(--text-muted)]">
          <span className="h-1 w-1 rounded-full bg-current" />
          <span className="h-1 w-1 rounded-full bg-current" />
          <span className="h-1 w-1 rounded-full bg-current" />
        </div>
      );

    default:
      return null;
  }
}

export function BlogBlockRenderer({ data }: BlogBlockRendererProps) {
  const blocks = data?.blocks ?? [];

  if (blocks.length === 0) {
    return (
      <p className="py-6 text-sm italic text-[var(--text-muted)]">
        This article does not contain any blocks yet. Select &ldquo;Edit in Editor.js&rdquo; to begin writing.
      </p>
    );
  }

  return <div className="space-y-3">{blocks.map((block, index) => renderBlock(block, index))}</div>;
}
