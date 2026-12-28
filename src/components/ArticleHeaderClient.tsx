"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "@/components/Providers";
import type { PostMeta } from "@/lib/posts";

export function ArticleHeaderClient({ post }: { post: PostMeta }) {
  const { t } = useLocale();

  return (
    <header className="mb-10 pt-2">
      <Link
        href="/blog"
        className="mb-8 inline-flex items-center gap-1.5 text-[13px] text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t.blog.backToBlog}
      </Link>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-ink-faint">
        <time dateTime={post.publishedAt}>{post.publishedAt}</time>
        <span aria-hidden="true">·</span>
        <span>{t.blog.readTime(post.readingTimeMinutes)}</span>
        {post.draft && (
          <>
            <span aria-hidden="true">·</span>
            <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-ink-muted">
              {t.blog.draft}
            </span>
          </>
        )}
      </div>

      <h1 className="mt-3 text-[24px] font-medium leading-tight tracking-[-0.02em] text-ink sm:text-[28px]">
        {post.title}
      </h1>

      {post.summary && (
        <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">
          {post.summary}
        </p>
      )}

      {post.tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border bg-surface/60 px-2 py-0.5 font-mono text-[11px] text-ink-muted"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </header>
  );
}
