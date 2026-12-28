"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale } from "@/components/Providers";
import type { ProjectItem } from "@/lib/site";
import { PROSE_CLASS, TAG_CHIP_CLASS } from "@/lib/styles";

interface ProjectDetailClientProps {
  project: ProjectItem;
  architectureTr: React.ReactNode;
  architectureEn: React.ReactNode;
  previous: ProjectItem | null;
  next: ProjectItem | null;
}

export function ProjectDetailClient({
  project,
  architectureTr,
  architectureEn,
  previous,
  next,
}: ProjectDetailClientProps) {
  const { locale, t } = useLocale();
  const architectureNode = locale === "tr" ? architectureTr : architectureEn;

  return (
    <article>
      <header className="mb-10 pt-2">
        <Link
          href="/projects"
          className="mb-8 inline-flex items-center gap-1.5 text-[13px] text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.projects.backToProjects}
        </Link>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-ink-faint">
          <span className="tabular-nums">{project.year}</span>
          <span aria-hidden="true">·</span>
          <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-ink-muted">
            {t.projects.status[project.status]}
          </span>
        </div>

        <h1 className="mt-3 text-[24px] font-medium leading-tight tracking-[-0.02em] text-ink sm:text-[28px]">
          {project.title}
        </h1>

        {project.summary[locale] && (
          <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">
            {project.summary[locale]}
          </p>
        )}

        {(project.repoUrl || project.demoUrl) && (
          <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-[12px] text-ink-muted">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-border underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
              >
                GitHub ↗
              </a>
            )}
            {project.demoUrl && (
              <Link
                href={project.demoUrl}
                className="underline decoration-border underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
              >
                {t.projects.demo} ↗
              </Link>
            )}
          </div>
        )}
      </header>

      {architectureNode && (
        <div className={PROSE_CLASS}>{architectureNode}</div>
      )}

      {project.stack.length > 0 && (
        <section className="mt-10 border-t border-border/70 pt-6">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
            {t.projects.techStack}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <span key={tech} className={TAG_CHIP_CLASS}>
                {tech}
              </span>
            ))}
          </div>
        </section>
      )}

      {(previous || next) && (
        <nav className="mt-14 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
          <div>
            {previous && (
              <Link
                href={`/projects/${previous.slug}`}
                className="group flex flex-col gap-0.5 py-1"
              >
                <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-faint">
                  <ArrowLeft className="h-3 w-3" />
                  {t.projects.previous}
                </span>
                <span className="text-[14px] text-ink underline-offset-4 group-hover:underline group-hover:decoration-border">
                  {previous.title}
                </span>
              </Link>
            )}
          </div>

          <div>
            {next && (
              <Link
                href={`/projects/${next.slug}`}
                className="group flex flex-col items-start gap-0.5 py-1 sm:items-end sm:text-right"
              >
                <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-faint">
                  {t.projects.next}
                  <ArrowRight className="h-3 w-3" />
                </span>
                <span className="text-[14px] text-ink underline-offset-4 group-hover:underline group-hover:decoration-border">
                  {next.title}
                </span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </article>
  );
}
