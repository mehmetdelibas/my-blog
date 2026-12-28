"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { useLocale } from "@/components/Providers";
import type { ProjectItem } from "@/lib/site";
import { TAG_CHIP_CLASS } from "@/lib/styles";

const PROJECTS_PER_PAGE = 6;

export function ProjectsClient({ projects }: { projects: ProjectItem[] }) {
  const { locale, t } = useLocale();
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(projects.length / PROJECTS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const visibleProjects = useMemo(() => {
    const start = (currentPage - 1) * PROJECTS_PER_PAGE;
    return projects.slice(start, start + PROJECTS_PER_PAGE);
  }, [projects, currentPage]);

  return (
    <div className="space-y-8">
      <PageHeader
        title={t.projects.title}
        subtitle={t.projects.subtitle}
        meta={t.projects.projectCount(projects.length)}
      />

      {projects.length === 0 ? (
        <p className="py-8 text-[14px] text-ink-muted">-</p>
      ) : (
        <>
          <section className="divide-y divide-border/70">
            {visibleProjects.map((project) => (
              <article key={project.slug} className="space-y-2.5 py-5 first:pt-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-ink-faint">
                  <span className="tabular-nums">{project.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-ink-muted">
                    {t.projects.status[project.status]}
                  </span>
                </div>

                <h2 className="text-[15px] font-medium tracking-[-0.01em] text-ink">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="underline-offset-4 transition-colors hover:text-accent hover:underline"
                  >
                    {project.title}
                  </Link>
                </h2>

                {project.summary[locale] && (
                  <p className="line-clamp-2 text-[14px] leading-relaxed text-ink-muted">
                    {project.summary[locale]}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 6).map((tech) => (
                      <span key={tech} className={TAG_CHIP_CLASS}>
                        {tech}
                      </span>
                    ))}
                    {project.stack.length > 6 && (
                      <span className="font-mono text-[11px] text-ink-faint">
                        +{project.stack.length - 6}
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-3 font-mono text-[12px] text-ink-faint">
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="transition-colors hover:text-ink"
                      >
                        GitHub ↗
                      </a>
                    )}
                    <Link
                      href={`/projects/${project.slug}`}
                      className="transition-colors hover:text-ink"
                    >
                      {t.projects.readNotes} →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </section>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-between border-t border-border/70 pt-6 font-mono text-[12px] text-ink-muted"
            >
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="transition-colors hover:text-ink disabled:opacity-40"
              >
                ← {locale === "tr" ? "Önceki" : "Prev"}
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`px-1.5 py-0.5 transition-colors ${
                        num === currentPage
                          ? "font-medium text-ink underline underline-offset-4"
                          : "text-ink-faint hover:text-ink"
                      }`}
                    >
                      {num}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="transition-colors hover:text-ink disabled:opacity-40"
              >
                {locale === "tr" ? "Sonraki" : "Next"} →
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
