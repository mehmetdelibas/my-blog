"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import { MarkdownPreviewEditor } from "@/components/MarkdownPreviewEditor";
import { useLocale } from "@/components/Providers";
import type { ProjectItem } from "@/lib/site";

type StorageMode = "local" | "github";

export function AdminProjectsPanel() {
  const { locale, t } = useLocale();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [status, setStatus] = useState<ProjectItem["status"]>("active");
  const [summaryTr, setSummaryTr] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [architectureTr, setArchitectureTr] = useState("");
  const [architectureEn, setArchitectureEn] = useState("");
  const [stack, setStack] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
    link?: string;
  } | null>(null);

  const loadProjects = useCallback(async () => {
    const res = await fetch("/api/projects", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as { projects: ProjectItem[] };
    setProjects(data.projects || []);
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const startNewProject = () => {
    setSelectedSlug(null);
    setTitle("");
    setSlug("");
    setYear(String(new Date().getFullYear()));
    setStatus("active");
    setSummaryTr("");
    setSummaryEn("");
    setArchitectureTr("");
    setArchitectureEn("");
    setStack("");
    setRepoUrl("");
    setDemoUrl("");
    setFeedback(null);
  };

  const selectProject = (project: ProjectItem) => {
    setSelectedSlug(project.slug);
    setTitle(project.title);
    setSlug(project.slug);
    setYear(project.year);
    setStatus(project.status);
    setSummaryTr(project.summary.tr);
    setSummaryEn(project.summary.en);
    setArchitectureTr(project.architecture.tr);
    setArchitectureEn(project.architecture.en);
    setStack(project.stack.join(", "));
    setRepoUrl(project.repoUrl || "");
    setDemoUrl(project.demoUrl || "");
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalSlug: selectedSlug ?? undefined,
          title,
          slug: slug.trim() || title,
          year,
          status,
          summaryTr,
          summaryEn,
          architectureTr,
          architectureEn,
          stack,
          repoUrl,
          demoUrl,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        project?: ProjectItem;
        projects?: ProjectItem[];
        mode?: StorageMode;
        commitUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          message:
            data.error || `Proje kaydedilemedi (HTTP ${res.status}).`,
        });
        return;
      }

      if (data.projects) setProjects(data.projects);
      if (data.project) {
        setSelectedSlug(data.project.slug);
        setSlug(data.project.slug);
      }

      setFeedback({
        type: "success",
        message:
          data.mode === "github"
            ? locale === "tr"
              ? "Proje GitHub'a kaydedildi. Vercel birkaç saniye içinde güncellenecek."
              : "Project saved to GitHub. Vercel will redeploy shortly."
            : locale === "tr"
            ? "Proje kaydedildi."
            : "Project saved.",
        link: data.commitUrl || "/projects",
      });
    } catch {
      setFeedback({
        type: "error",
        message:
          locale === "tr"
            ? "Kaydederken ağ hatası oluştu."
            : "Network error while saving.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedSlug || deleting) return;
    const msg =
      locale === "tr"
        ? "Bu projeyi kalıcı olarak silmek istediğine emin misin?"
        : "Are you sure you want to permanently delete this project?";
    if (!window.confirm(msg)) return;

    setDeleting(true);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/projects?slug=${encodeURIComponent(selectedSlug)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        projects?: ProjectItem[];
        mode?: StorageMode;
        commitUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          message:
            data.error || `Silme başarısız oldu (HTTP ${res.status}).`,
        });
        return;
      }

      if (data.projects) {
        setProjects(data.projects);
      } else {
        setProjects((prev) => prev.filter((p) => p.slug !== selectedSlug));
      }

      startNewProject();
      setFeedback({
        type: "success",
        message:
          data.mode === "github"
            ? locale === "tr"
              ? "Proje GitHub'dan silindi. Canlı siteden düşmesi için Vercel yeniden deploy oluyor (~30-60 sn)."
              : "Project deleted from GitHub. Vercel is redeploying (~30-60s)."
            : locale === "tr"
            ? "Proje silindi."
            : "Project deleted.",
        link: data.commitUrl,
      });
    } catch {
      setFeedback({
        type: "error",
        message:
          locale === "tr"
            ? "Silme sırasında ağ hatası oluştu."
            : "Network error while deleting.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          {locale === "tr" ? "Mevcut Projeler" : "Existing Projects"} (
          {projects.length})
        </p>
        <button
          type="button"
          onClick={startNewProject}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[12.5px] text-ink transition-colors hover:bg-surface"
        >
          <Plus className="h-3.5 w-3.5" />
          {locale === "tr" ? "Yeni Proje" : "New Project"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {projects.map((project) => (
          <button
            key={project.slug}
            type="button"
            onClick={() => selectProject(project)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12.5px] transition-colors ${
              selectedSlug === project.slug
                ? "border-ink bg-ink text-canvas"
                : "border-border bg-surface/40 text-ink-muted hover:border-ink/30 hover:text-ink"
            }`}
          >
            <span className="max-w-[180px] truncate">{project.title}</span>
            <span className="font-mono text-[10px] opacity-70">
              {project.year}
            </span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {locale === "tr" ? "Proje Adı" : "Project Name"}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: myBlog"
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 text-[14.5px] font-medium text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="my-project"
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 font-mono text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
                {locale === "tr" ? "Yıl" : "Year"}
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 font-mono text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
                {locale === "tr" ? "Durum" : "Status"}
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as ProjectItem["status"])
                }
                className="w-full rounded-lg border border-border bg-surface/30 px-2.5 py-2 text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
              >
                <option value="active">{t.projects.status.active}</option>
                <option value="shipped">{t.projects.status.shipped}</option>
                <option value="wip">{t.projects.status.wip}</option>
              </select>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {locale === "tr" ? "Kısa Özet (TR)" : "Short Summary (TR)"}
            </label>
            <input
              type="text"
              required
              value={summaryTr}
              onChange={(e) => setSummaryTr(e.target.value)}
              placeholder="Tek satırlık teknik açıklama..."
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 text-[13.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {locale === "tr"
                ? "Kısa Özet (EN — boşsa TR kullanılır)"
                : "Short Summary (EN — optional)"}
            </label>
            <input
              type="text"
              value={summaryEn}
              onChange={(e) => setSummaryEn(e.target.value)}
              placeholder="One-line technical description..."
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 text-[13.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div className="sm:col-span-2">
            <MarkdownPreviewEditor
              label={
                locale === "tr"
                  ? "Mimari Notu (TR — MDX / Markdown)"
                  : "Architecture Note (TR — MDX / Markdown)"
              }
              value={architectureTr}
              onChange={setArchitectureTr}
              rows={8}
              writeLabel={t.admin.writeTab}
              previewLabel={t.admin.previewTab}
              emptyPreviewLabel={
                locale === "tr"
                  ? "Önizlenecek içerik yok..."
                  : "Nothing to preview yet..."
              }
              placeholder={
                "## Mimari\n\n- **Backend:** .NET / Node.js\n- **Veritabanı:** PostgreSQL\n\n```ts\nconsole.log('Merhaba');\n```"
              }
            />
          </div>

          <div className="sm:col-span-2">
            <MarkdownPreviewEditor
              label={
                locale === "tr"
                  ? "Mimari Notu (EN — MDX / Markdown, opsiyonel)"
                  : "Architecture Note (EN — MDX / Markdown, optional)"
              }
              value={architectureEn}
              onChange={setArchitectureEn}
              rows={6}
              writeLabel={t.admin.writeTab}
              previewLabel={t.admin.previewTab}
              emptyPreviewLabel={
                locale === "tr"
                  ? "Boş bırakılırsa TR notu kullanılır."
                  : "Falls back to TR note if left empty."
              }
              placeholder="## Architecture\n\nHow it works and key architectural trade-offs..."
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              {locale === "tr"
                ? "Teknolojiler (virgülle ayır)"
                : "Tech Stack (comma-separated)"}
            </label>
            <input
              type="text"
              value={stack}
              onChange={(e) => setStack(e.target.value)}
              placeholder="Next.js, TypeScript, PostgreSQL"
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 font-mono text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              GitHub URL
            </label>
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 font-mono text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-ink-muted">
              Demo / Live URL
            </label>
            <input
              type="text"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://... veya /"
              className="w-full rounded-lg border border-border bg-surface/30 px-3 py-2 font-mono text-[12.5px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-canvas"
            />
          </div>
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
    </div>
  );
}
