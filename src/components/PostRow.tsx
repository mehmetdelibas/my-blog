import Link from "next/link";
import type { PostMeta } from "@/lib/posts";

interface PostRowProps {
  post: PostMeta;
  showSummary?: boolean;
  draftLabel?: string;
}

export function PostRow({
  post,
  showSummary = false,
  draftLabel = "Draft",
}: PostRowProps) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:gap-5"
    >
      <time
        dateTime={post.publishedAt}
        className="w-[92px] shrink-0 font-mono text-[13px] tabular-nums text-ink-faint"
      >
        {post.publishedAt}
      </time>

      <div className="min-w-0 flex-1">
        <span className="text-[15px] text-ink underline-offset-4 transition-colors group-hover:underline group-hover:decoration-border">
          {post.title}
        </span>
        {post.draft && (
          <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            [{draftLabel}]
          </span>
        )}
        {showSummary && post.summary && (
          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-muted">
            {post.summary}
          </p>
        )}
      </div>
    </Link>
  );
}
