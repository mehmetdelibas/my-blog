"use client";

import React from "react";
import Link from "next/link";
import { useLocale } from "@/components/Providers";
import type { ProjectItem } from "@/lib/site";

export interface RenderedProject extends ProjectItem {
  renderedArchitecture: {
    tr: React.ReactNode;
    en: React.ReactNode;
  };
}

export function ProjectsClient({ projects }: { projects: RenderedProject[] }) {
  const { locale, t } = useLocale();

  return (
    <div className="pt-6">
      <header className="mb-4 border-b border-border pb-8">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          {t.projects.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted sm:text-lg">
          {t.projects.subtitle}
        </p>
      </header>

      {projects.length === 0 ? (
        <p className="py-12 text-base text-ink-muted">-</p>
      ) : (
        <div className="divide-y divide-border">
          {projects.map((project) => {
            const architectureNode = project.renderedArchitecture[locale];

            return (
              <article key={project.slug} className="space-y-4 py-8 sm:py-10">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                      {project.title}
                    </h2>
                    <span className="font-mono text-[13px] text-ink-muted">
                      {project.year}
                    </span>
                    <span className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                      {t.projects.status[project.status]}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 font-mono text-[13px] text-ink-muted">
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="transition-colors duration-150 hover:text-accent"
                      >
                        GitHub ↗
                      </a>
                    )}
                    {project.demoUrl && (
                      <Link
                        href={project.demoUrl}
                        className="transition-colors duration-150 hover:text-accent"
                      >
                        {t.projects.demo} ↗
                      </Link>
                    )}
                  </div>
                </div>

                <p className="text-base leading-relaxed text-ink sm:text-lg">
                  {project.summary[locale]}
                </p>

                {architectureNode && (
                  <div className="pt-2">
                    <p className="mb-2 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-accent">
                      {t.projects.architecture}
                    </p>
                    <div className="prose prose-neutral max-w-none dark:prose-invert">
                      {architectureNode}
                    </div>
                  </div>
                )}

                {project.stack.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-surface px-2 py-0.5 font-mono text-[12.5px] text-ink-muted"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
