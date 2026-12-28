"use client";

import React from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { useLocale } from "@/components/Providers";
import type { ProjectItem } from "@/lib/site";
import { PROSE_CLASS, TAG_CHIP_CLASS } from "@/lib/styles";

export interface RenderedProject extends ProjectItem {
  renderedArchitecture: {
    tr: React.ReactNode;
    en: React.ReactNode;
  };
}

export function ProjectsClient({ projects }: { projects: RenderedProject[] }) {
  const { locale, t } = useLocale();

  return (
    <div className="space-y-8">
      <PageHeader
        title={t.projects.title}
        subtitle={t.projects.subtitle}
        meta={`${projects.length}`}
      />

      {projects.length === 0 ? (
        <p className="py-8 text-[14px] text-ink-muted">-</p>
      ) : (
        <section className="divide-y divide-border/70">
          {projects.map((project) => {
            const architectureNode = project.renderedArchitecture[locale];

            return (
              <article key={project.slug} className="space-y-3 py-6 first:pt-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h2 className="text-[15px] font-medium tracking-[-0.01em] text-ink">
                      {project.title}
                    </h2>
                    <span className="font-mono text-[12px] tabular-nums text-ink-faint">
                      {project.year}
                    </span>
                    <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      {t.projects.status[project.status]}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-[12px] text-ink-faint">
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
                    {project.demoUrl && (
                      <Link
                        href={project.demoUrl}
                        className="transition-colors hover:text-ink"
                      >
                        {t.projects.demo} ↗
                      </Link>
                    )}
                  </div>
                </div>

                <p className="text-[14px] leading-relaxed text-ink-muted">
                  {project.summary[locale]}
                </p>

                {architectureNode && (
                  <div className="pt-1">
                    <p className="mb-1 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                      {t.projects.architecture}
                    </p>
                    <div className={PROSE_CLASS}>{architectureNode}</div>
                  </div>
                )}

                {project.stack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.stack.map((tech) => (
                      <span key={tech} className={TAG_CHIP_CLASS}>
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
