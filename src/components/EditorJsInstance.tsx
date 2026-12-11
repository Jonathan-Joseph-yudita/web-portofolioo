"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import type { EditorJsData } from "@/types/blog";

interface EditorJsInstanceProps {
  editorKey: string;
  initialData: EditorJsData;
  onChange: (data: EditorJsData) => void;
  readOnly?: boolean;
}

/**
 * Wrapper Editor.js sisi-klien dengan dynamic import agar aman untuk Next.js SSR & Vercel.
 */
export function EditorJsInstance({
  editorKey,
  initialData,
  onChange,
  readOnly = false,
}: EditorJsInstanceProps) {
  const reactId = useId().replace(/:/g, "");
  const holderId = `editorjs-${reactId}-${editorKey}`;
  const editorRef = useRef<{ destroy?: () => void; isReady?: Promise<void> } | null>(null);
  const onChangeRef = useRef(onChange);
  const initialDataRef = useRef(initialData);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  onChangeRef.current = onChange;
  initialDataRef.current = initialData;

  useEffect(() => {
    let cancelled = false;

    async function mountEditor() {
      setStatus("loading");
      try {
        const [
          EditorJSMod,
          HeaderMod,
          ListMod,
          QuoteMod,
          CodeMod,
          DelimiterMod,
          InlineCodeMod,
          MarkerMod,
          TableMod,
        ] = await Promise.all([
          import("@editorjs/editorjs"),
          import("@editorjs/header"),
          import("@editorjs/list"),
          import("@editorjs/quote"),
          import("@editorjs/code"),
          import("@editorjs/delimiter"),
          import("@editorjs/inline-code"),
          import("@editorjs/marker"),
          import("@editorjs/table"),
        ]);

        if (cancelled) return;

        const EditorJS = EditorJSMod.default;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const Header = HeaderMod.default as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const List = ListMod.default as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const Quote = QuoteMod.default as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const CodeTool = CodeMod.default as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const Delimiter = DelimiterMod.default as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const InlineCode = InlineCodeMod.default as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const Marker = MarkerMod.default as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const Table = TableMod.default as any;

        const holderEl = document.getElementById(holderId);
        if (!holderEl) return;
        holderEl.innerHTML = "";

        const instance = new EditorJS({
          holder: holderId,
          readOnly,
          autofocus: !readOnly,
          placeholder: "Mulai menulis cerita, catatan teknis, atau tekan '/' untuk memilih blok...",
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data: initialDataRef.current as any,
          tools: {
            header: {
              class: Header,
              inlineToolbar: true,
              config: {
                placeholder: "Tulis judul bagian...",
                levels: [1, 2, 3, 4],
                defaultLevel: 2,
              },
            },
            list: {
              class: List,
              inlineToolbar: true,
              config: {
                defaultStyle: "unordered",
              },
            },
            quote: {
              class: Quote,
              inlineToolbar: true,
              config: {
                quotePlaceholder: "Tulis kutipan...",
                captionPlaceholder: "Sumber atau penulis",
              },
            },
            code: {
              class: CodeTool,
              config: {
                placeholder: "Tempel potongan kode di sini...",
              },
            },
            table: {
              class: Table,
              inlineToolbar: true,
            },
            delimiter: Delimiter,
            inlineCode: InlineCode,
            marker: Marker,
          },
          onChange: async (api) => {
            if (cancelled) return;
            try {
              const saved = await api.saver.save();
              onChangeRef.current(saved as unknown as EditorJsData);
            } catch {
              // Ignore transient save errors while typing
            }
          },
        });

        editorRef.current = instance;
        await instance.isReady;

        if (!cancelled) {
          setStatus("ready");
        } else if (typeof instance.destroy === "function") {
          instance.destroy();
        }
      } catch (err) {
        console.error("Gagal memuat Editor.js:", err);
        if (!cancelled) {
          setStatus("error");
        }
      }
    }

    mountEditor();

    return () => {
      cancelled = true;
      const current = editorRef.current;
      editorRef.current = null;
      if (current?.isReady) {
        current.isReady
          .then(() => {
            if (typeof current.destroy === "function") {
              current.destroy();
            }
          })
          .catch(() => {});
      }
    };
  }, [holderId, readOnly]);

  return (
    <div className="editorjs-wrapper relative min-h-[340px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-4 py-4 sm:px-6">
      {status === "loading" && (
        <div className="flex items-center gap-2 py-8 text-xs text-[var(--text-muted)]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          Memuat ruang tulis Editor.js...
        </div>
      )}
      {status === "error" && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
          Gagal menginisialisasi Editor.js. Silakan muat ulang halaman.
        </div>
      )}
      <div id={holderId} className={status === "loading" ? "opacity-0" : "opacity-100 transition-opacity"} />
    </div>
  );
}
