"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Lock,
  LogOut,
  PenLine,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { AdminProjectsPanel } from "@/components/AdminProjectsPanel";
import { useLocale } from "@/components/Providers";
import type { Post } from "@/lib/posts";

type StorageMode = "local" | "github";

function renderSimplePreview(markdown: string): string {
  const escape = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const blocks = markdown.split(/\n\n+/);
  return blocks
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return "";

      if (trimmed.startsWith("```")) {
        const lines = trimmed.split("\n");
        const code = lines.slice(1, lines[lines.length - 1].startsWith("```") ? -1 : undefined).join("\n");
        return `<pre class="overflow-x-auto rounded-lg border border-border bg-surface p-3 font-mono text-xs">${escape(code)}</pre>`;
      }
      if (trimmed.startsWith("### ")) {
        return `<h3 class="mt-5 text-base font-semibold text-ink">${escape(trimmed.slice(4))}</h3>`;
      }
      if (trimmed.startsWith("## ")) {
        return `<h2 class="mt-6 text-lg font-semibold text-ink">${escape(trimmed.slice(3))}</h2>`;
      }
      if (trimmed.startsWith("# ")) {
        return `<h1 class="mt-6 text-xl font-semibold text-ink">${escape(trimmed.slice(2))}</h1>`;
      }
      if (trimmed.startsWith("> ")) {
        return `<blockquote class="border-l-2 border-border pl-3 italic text-ink-muted">${escape(trimmed.slice(2))}</blockquote>`;
      }

      const inline = escape(trimmed)
        .replace(/`([^`]+)`/g, '<code class="rounded border border-border bg-surface px-1 py-0.5 font-mono text-xs">$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-ink">$1</strong>')
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/\n/g, "<br />");

      return `<p class="text-[14.5px] leading-relaxed text-ink-muted">${inline}</p>`;
    })
    .join("");
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function AdminClient({
  initialAuthenticated,
  initialStorageMode,
}: {
  initialAuthenticated: boolean;
  initialStorageMode: StorageMode;
}) {
  const { t } = useLocale();
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [storageMode, setStorageMode] = useState<StorageMode>(initialStorageMode);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [publishedAt, setPublishedAt] = useState(todayIso());
  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState("");
  const [draft, setDraft] = useState(false);
  const [content, setContent] = useState("");

  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [section, setSection] = useState<"posts" | "projects">("posts");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
    link?: string;
  } | null>(null);

  const loadPosts = useCallback(async () => {
    const res = await fetch("/api/posts", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as {
      posts: Post[];
      storageMode: StorageMode;
    };
    setPosts(data.posts || []);
    setStorageMode(data.storageMode);
  }, []);

  useEffect(() => {
    if (authenticated) {
      void loadPosts();
    }
  }, [authenticated, loadPosts]);

  const startNewPost = () => {
    setSelectedSlug(null);
    setTitle("");
    setSlug("");
    setPublishedAt(todayIso());
    setSummary("");
    setTags("not");
    setDraft(false);
    setContent("");
    setFeedback(null);
    setActiveTab("write");
  };

  const selectPost = (post: Post) => {
    setSelectedSlug(post.slug);
    setTitle(post.title);
    setSlug(post.slug);
    setPublishedAt(post.publishedAt);
    setSummary(post.summary);
    setTags(post.tags.join(", "));
    setDraft(post.draft);
    setContent(post.content);
    setFeedback(null);
    setActiveTab("write");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setAuthError(data.error || t.admin.invalidPassword);
      return;
    }
    const data = (await res.json()) as { storageMode: StorageMode };
    setStorageMode(data.storageMode);
    setAuthenticated(true);
    setPassword("");
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthenticated(false);
    setPosts([]);
    startNewPost();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug.trim() || `${publishedAt}-${title}`,
          publishedAt,
          summary,
          tags,
          draft,
          content,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        slug?: string;
        commitUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Failed to save post.",
        });
        return;
      }

      if (data.slug) {
        setSelectedSlug(data.slug);
        setSlug(data.slug);
      }

      setFeedback({
        type: "success",
        message: t.admin.savedSuccess,
        link: data.commitUrl || (data.slug && !draft ? `/blog/${data.slug}` : undefined),
      });

      await loadPosts();
    } catch {
      setFeedback({ type: "error", message: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedSlug || deleting) return;
    if (!window.confirm(t.admin.confirmDelete)) return;

    const targetSlug = selectedSlug;
    setDeleting(true);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/posts?slug=${encodeURIComponent(targetSlug)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: StorageMode;
        commitUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          message:
            data.error ||
            `Silme başarısız oldu (HTTP ${res.status}). GITHUB_TOKEN yetkisini (Contents: Read and write) ve repo ayarlarını kontrol et.`,
        });
        return;
      }

      setPosts((prev) => prev.filter((p) => p.slug !== targetSlug));
      setSelectedSlug(null);
      setTitle("");
      setSlug("");
      setPublishedAt(todayIso());
      setSummary("");
      setTags("not");
      setDraft(false);
      setContent("");
      setActiveTab("write");
      setFeedback({
        type: "success",
        message:
          data.mode === "github"
            ? "Yazı GitHub reposundan silindi. Canlı siteden düşmesi için Vercel yeniden deploy oluyor (~30-60 sn)."
            : "Yazı silindi.",
        link: data.commitUrl,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Silme sırasında ağ hatası oluştu.",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-sm pt-12 animate-fade-in">
        <div className="rounded-2xl border border-border bg-surface/40 p-6">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-canvas text-ink">
            <Lock className="h-4 w-4" />
          </div>
          <h1 className="text-xl font-medium tracking-tight text-ink">
            {t.admin.title}
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
            {t.admin.subtitle}
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[12px] font-medium text-ink-muted"
              >
                {t.admin.passwordLabel}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.admin.passwordPlaceholder}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-[14px] text-ink outline-none transition-colors focus:border-ink/40"
              />
            </div>

            {authError && (
              <p className="text-[12.5px] text-red-500">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-ink py-2 text-[13.5px] font-medium text-canvas transition-opacity hover:opacity-85"
            >
              {t.admin.loginButton}
            </button>
          </form>

          <p className="mt-5 border-t border-border/70 pt-4 font-mono text-[11px] text-ink-faint">
            {storageMode === "github"
              ? t.admin.storageGitHub
              : t.admin.storageLocal}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-4 animate-fade-in">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.03em] text-ink">
            {t.admin.title}
          </h1>
          <p className="mt-1 font-mono text-[11.5px] text-ink-faint">
            {storageMode === "github"
              ? t.admin.storageGitHub
              : t.admin.storageLocal}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {section === "posts" && (
            <button
              type="button"
              onClick={startNewPost}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[13px] text-ink transition-colors hover:bg-surface"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.admin.newPost}
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[13px] text-ink-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t.admin.logoutButton}
          </button>
        </div>
      </header>

      {/* Section Switcher: Posts / Projects */}
      <div className="flex items-center gap-5 border-b border-border/70 text-[13.5px]">
        <button
          type="button"
          onClick={() => setSection("posts")}
          className={`border-b-2 pb-2.5 transition-colors ${
            section === "posts"
              ? "border-ink font-medium text-ink"
              : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          {t.nav.blog}
        </button>
        <button
          type="button"
          onClick={() => setSection("projects")}
          className={`border-b-2 pb-2.5 transition-colors ${
            section === "projects"
              ? "border-ink font-medium text-ink"
              : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          {t.nav.projects}
        </button>
      </div>

      {section === "projects" ? (
        <AdminProjectsPanel />
      ) : (
        <>
      {/* Post Picker Strip */}
      <div className="space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          {t.admin.postsList} ({posts.length})
        </p>
        <div className="flex flex-wrap gap-2">
          {posts.map((post) => (
            <button
              key={post.slug}
              type="button"
              onClick={() => selectPost(post)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12.5px] transition-colors ${
                selectedSlug === post.slug
                  ? "border-ink bg-ink text-canvas"
                  : "border-border bg-surface/40 text-ink-muted hover:border-ink/30 hover:text-ink"
              }`}
            >
              <span className="max-w-[180px] truncate">{post.title}</span>
              {post.draft && (
                <span className="font-mono text-[10px] opacity-70">
                  [{t.blog.draft}]
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Editor Form */}
      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {t.admin.fieldTitle}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bugün aklımdan geçenler..."
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 text-[15px] font-medium text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {t.admin.fieldSlug}
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={`${publishedAt}-yeni-not`}
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 font-mono text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {t.admin.fieldDate}
            </label>
            <input
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 font-mono text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {t.admin.fieldSummary}
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Yazının tek cümlelik özeti..."
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 text-[13.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {t.admin.fieldTags}{" "}
              <span className="font-normal text-ink-faint">
                — {t.admin.fieldTagsHint}
              </span>
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="not, kişisel, yazılım"
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 font-mono text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>
        </div>

        {/* Write / Preview Switcher */}
        <div className="overflow-hidden rounded-xl border border-border bg-canvas">
          <div className="flex items-center justify-between border-b border-border bg-surface/50 px-3 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("write")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] transition-colors ${
                  activeTab === "write"
                    ? "bg-canvas font-medium text-ink shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <PenLine className="h-3 w-3" />
                {t.admin.writeTab}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] transition-colors ${
                  activeTab === "preview"
                    ? "bg-canvas font-medium text-ink shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Eye className="h-3 w-3" />
                {t.admin.previewTab}
              </button>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-[12px] text-ink-muted">
              <input
                type="checkbox"
                checked={draft}
                onChange={(e) => setDraft(e.target.checked)}
                className="rounded border-border"
              />
              {t.admin.fieldDraft}
            </label>
          </div>

          {activeTab === "write" ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={14}
              placeholder="## Başlık&#10;&#10;Buraya kendin için dilediğin gibi yazabilirsin..."
              className="w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-ink outline-none placeholder:text-ink-faint"
            />
          ) : (
            <div
              className="min-h-[300px] space-y-4 p-5"
              dangerouslySetInnerHTML={{
                __html: renderSimplePreview(content || "..."),
              }}
            />
          )}
        </div>

        {feedback && (
          <div
            className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-[13px] ${
              feedback.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {feedback.message}
            </span>
            {feedback.link && (
              <Link
                href={feedback.link}
                className="inline-flex items-center gap-1 underline underline-offset-4"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {t.projects.demo}
              </Link>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-2 text-[13.5px] font-medium text-canvas transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? t.admin.savingButton : t.admin.saveButton}
          </button>

          {selectedSlug && (
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3.5 py-2 text-[13px] text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? "..." : t.admin.deleteButton}
            </button>
          )}
        </div>
      </form>
        </>
      )}
    </div>
  );
}
