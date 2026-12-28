"use client";

import React, { useState } from "react";
import { Eye, PenLine } from "lucide-react";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInline(text: string): string {
  return escapeHtml(text)
    .replace(
      /`([^`]+)`/g,
      '<code class="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em] text-ink">$1</code>'
    )
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer" class="editorial-link text-ink">$1</a>'
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-ink">$1</strong>')
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

export function renderMarkdownPreview(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let inList: "ul" | "ol" | null = null;

  const closeList = () => {
    if (inList) {
      html.push(`</${inList}>`);
      inList = null;
    }
  };

  for (const rawLine of lines) {
    if (rawLine.trim().startsWith("```")) {
      closeList();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        html.push(
          `<pre class="my-4 overflow-x-auto rounded-lg border border-[#2d3139] bg-[#181a1f] p-4 font-mono text-[13px] leading-relaxed text-[#f0f2f5]"><code>${escapeHtml(
            codeLines.join("\n")
          )}</code></pre>`
        );
        inCodeBlock = false;
        codeLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    const trimmed = rawLine.trim();

    if (!trimmed) {
      closeList();
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      closeList();
      html.push('<hr class="my-6 border-border" />');
      continue;
    }

    if (trimmed.startsWith("### ")) {
      closeList();
      html.push(
        `<h3 class="mt-6 mb-2 font-display text-lg font-bold tracking-tight text-ink">${formatInline(
          trimmed.slice(4)
        )}</h3>`
      );
      continue;
    }

    if (trimmed.startsWith("## ")) {
      closeList();
      html.push(
        `<h2 class="mt-7 mb-2.5 font-display text-xl font-bold tracking-tight text-ink">${formatInline(
          trimmed.slice(3)
        )}</h2>`
      );
      continue;
    }

    if (trimmed.startsWith("# ")) {
      closeList();
      html.push(
        `<h1 class="mt-7 mb-3 font-display text-2xl font-bold tracking-tight text-ink">${formatInline(
          trimmed.slice(2)
        )}</h1>`
      );
      continue;
    }

    if (trimmed.startsWith("> ")) {
      closeList();
      html.push(
        `<blockquote class="my-4 border-l-4 border-accent pl-4 italic text-ink-muted">${formatInline(
          trimmed.slice(2)
        )}</blockquote>`
      );
      continue;
    }

    const ulMatch = /^[-*]\s+(.*)$/.exec(trimmed);
    if (ulMatch) {
      if (inList !== "ul") {
        closeList();
        inList = "ul";
        html.push('<ul class="my-3 list-disc space-y-1.5 pl-5 text-ink-muted">');
      }
      html.push(`<li>${formatInline(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = /^\d+\.\s+(.*)$/.exec(trimmed);
    if (olMatch) {
      if (inList !== "ol") {
        closeList();
        inList = "ol";
        html.push('<ol class="my-3 list-decimal space-y-1.5 pl-5 text-ink-muted">');
      }
      html.push(`<li>${formatInline(olMatch[1])}</li>`);
      continue;
    }

    closeList();
    html.push(
      `<p class="my-3 text-[15px] leading-relaxed text-ink-muted">${formatInline(
        trimmed
      )}</p>`
    );
  }

  if (inCodeBlock) {
    html.push(
      `<pre class="my-4 overflow-x-auto rounded-lg border border-[#2d3139] bg-[#181a1f] p-4 font-mono text-[13px] leading-relaxed text-[#f0f2f5]"><code>${escapeHtml(
        codeLines.join("\n")
      )}</code></pre>`
    );
  }
  closeList();

  return html.join("");
}

interface MarkdownPreviewEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  writeLabel: string;
  previewLabel: string;
  emptyPreviewLabel?: string;
}

export function MarkdownPreviewEditor({
  label,
  value,
  onChange,
  placeholder,
  rows = 8,
  writeLabel,
  previewLabel,
  emptyPreviewLabel = "Önizlenecek içerik yok...",
}: MarkdownPreviewEditorProps) {
  const [tab, setTab] = useState<"write" | "preview">("write");

  return (
    <div className="space-y-1.5">
      <label className="block text-[12px] font-medium text-ink-muted">
        {label}
      </label>

      <div className="overflow-hidden rounded-lg border border-border bg-canvas">
        <div className="flex items-center gap-1 border-b border-border bg-surface/60 px-2.5 py-1.5">
          <button
            type="button"
            onClick={() => setTab("write")}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] transition-colors ${
              tab === "write"
                ? "bg-canvas font-medium text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <PenLine className="h-3 w-3" />
            {writeLabel}
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] transition-colors ${
              tab === "preview"
                ? "bg-canvas font-medium text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <Eye className="h-3 w-3" />
            {previewLabel}
          </button>
        </div>

        {tab === "write" ? (
          <textarea
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full resize-y bg-transparent p-3.5 font-mono text-[13px] leading-relaxed text-ink outline-none placeholder:text-ink-faint"
          />
        ) : (
          <div
            className="min-h-[160px] p-4"
            dangerouslySetInnerHTML={{
              __html: value.trim()
                ? renderMarkdownPreview(value)
                : `<p class="text-[14px] text-ink-faint">${escapeHtml(
                    emptyPreviewLabel
                  )}</p>`,
            }}
          />
        )}
      </div>
    </div>
  );
}
