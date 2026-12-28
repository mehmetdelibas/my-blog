"use client";

import Link from "next/link";
import { useLocale } from "@/components/Providers";
import type { ProjectItem } from "@/lib/site";

export function ProjectsClient({ projects }: { projects: ProjectItem[] }) {
  const { locale, t } = useLocale();

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <h1 className="text-[22px] font-medium tracking-[-0.02em] text-ink">
          {t.projects.title}
        </h1>
        <p className="text-[15px] leading-relaxed text-ink-muted">
          {t.projects.subtitle}
        </p>
      </header>

      {projects.length === 0 ? (
        <p className="py-6 text-[14px] text-ink-muted">-</p>
      ) : (
        <div className="divide-y divide-border">
          {projects.map((project) => (
            <article key={project.slug} className="space-y-3 py-7 first:pt-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <h2 className="text-[16px] font-medium tracking-[-0.01em] text-ink">
                    {project.title}
                  </h2>
                  <span className="font-mono text-[12px] text-ink-faint">
                    {project.year}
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

              <p className="text-[14.5px] leading-relaxed text-ink">
                {project.summary[locale]}
              </p>

              {project.architecture[locale] && (
                <p className="text-[14px] leading-relaxed text-ink-muted">
                  <span className="font-medium text-ink/90">
                    {t.projects.architecture}:{" "}
                  </span>
                  {project.architecture[locale]}
                </p>
              )}

              {project.stack.length > 0 && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 font-mono text-[11.5px] text-ink-faint">
                  {project.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
