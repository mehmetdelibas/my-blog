"use client";

import Link from "next/link";
import { useLocale } from "@/components/Providers";
import { PostRow } from "@/components/PostRow";
import type { PostMeta } from "@/lib/posts";
import { SITE_CONFIG, type ProjectItem } from "@/lib/site";

export function HomeClient({
  latestPosts,
  projects,
}: {
  latestPosts: PostMeta[];
  projects: ProjectItem[];
}) {
  const { locale, t } = useLocale();

  return (
    <div className="space-y-14">
      {/* Intro */}
      <section className="space-y-4">
        <h1 className="text-[22px] font-medium tracking-[-0.02em] text-ink">
          {SITE_CONFIG.name}
        </h1>
        <p className="text-[15.5px] leading-relaxed text-ink-muted">
          {SITE_CONFIG.intro[locale]}
        </p>
      </section>

      {/* Latest Posts */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[14px] font-medium tracking-[-0.01em] text-ink">
            {t.home.writing}
          </h2>
          <Link
            href="/blog"
            className="text-[13px] text-ink-faint transition-colors hover:text-ink"
          >
            {t.home.allPosts} →
          </Link>
        </div>

        {latestPosts.length === 0 ? (
          <p className="py-3 text-[14px] text-ink-muted">{t.home.emptyPosts}</p>
        ) : (
          <div className="flex flex-col">
            {latestPosts.map((post) => (
              <PostRow
                key={post.slug}
                post={post}
                draftLabel={t.blog.draft}
              />
            ))}
          </div>
        )}
      </section>

      {/* Projects — Simple text-based rows */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[14px] font-medium tracking-[-0.01em] text-ink">
            {t.home.projects}
          </h2>
          <Link
            href="/projects"
            className="text-[13px] text-ink-faint transition-colors hover:text-ink"
          >
            {t.home.allProjects} →
          </Link>
        </div>

        {projects.length === 0 ? (
          <p className="py-3 text-[14px] text-ink-muted">-</p>
        ) : (
          <div className="flex flex-col divide-y divide-border/70">
            {projects.map((project) => (
              <div
                key={project.slug}
                className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2.5">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-[15px] font-medium text-ink underline-offset-4 hover:underline hover:decoration-border"
                    >
                      {project.title}
                    </Link>
                    <span className="font-mono text-[12px] text-ink-faint">
                      {project.year}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[14px] leading-relaxed text-ink-muted">
                    {project.summary[locale]}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3 pt-1 font-mono text-[12px] text-ink-faint sm:pt-0">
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
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
