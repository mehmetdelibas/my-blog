"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale } from "@/components/Providers";
import type { PostMeta } from "@/lib/posts";

export function ArticleNavClient({
  previous,
  next,
}: {
  previous: PostMeta | null;
  next: PostMeta | null;
}) {
  const { t } = useLocale();

  if (!previous && !next) return null;

  return (
    <nav className="mt-14 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
      <div>
        {previous && (
          <Link
            href={`/blog/${previous.slug}`}
            className="group flex flex-col gap-0.5 py-1"
          >
            <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-faint">
              <ArrowLeft className="h-3 w-3" />
              {t.blog.previous}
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
            href={`/blog/${next.slug}`}
            className="group flex flex-col items-start gap-0.5 py-1 sm:items-end sm:text-right"
          >
            <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-faint">
              {t.blog.next}
              <ArrowRight className="h-3 w-3" />
            </span>
            <span className="text-[14px] text-ink underline-offset-4 group-hover:underline group-hover:decoration-border">
              {next.title}
            </span>
          </Link>
        )}
      </div>
    </nav>
  );
}
