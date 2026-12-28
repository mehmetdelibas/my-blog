"use client";

import { useMemo, useState } from "react";
import { useLocale } from "@/components/Providers";
import { PostRow } from "@/components/PostRow";
import type { PostMeta } from "@/lib/posts";

export function BlogListClient({
  posts,
  tags,
}: {
  posts: PostMeta[];
  tags: string[];
}) {
  const { t } = useLocale();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    if (!selectedTag) return posts;
    return posts.filter((post) => post.tags.includes(selectedTag));
  }, [posts, selectedTag]);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h1 className="text-[22px] font-medium tracking-[-0.02em] text-ink">
            {t.blog.title}
          </h1>
          <span className="font-mono text-[12px] text-ink-faint">
            {t.blog.postCount(filteredPosts.length)}
          </span>
        </div>
        <p className="text-[15px] leading-relaxed text-ink-muted">
          {t.blog.subtitle}
        </p>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-2 font-mono text-[12px]">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={`transition-colors ${
                selectedTag === null
                  ? "text-ink underline underline-offset-4"
                  : "text-ink-faint hover:text-ink"
              }`}
            >
              {t.blog.allTags}
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  setSelectedTag(selectedTag === tag ? null : tag)
                }
                className={`transition-colors ${
                  selectedTag === tag
                    ? "text-ink underline underline-offset-4"
                    : "text-ink-faint hover:text-ink"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </header>

      <section>
        {filteredPosts.length === 0 ? (
          <p className="py-8 text-[14px] text-ink-muted">
            {t.blog.noResults}
          </p>
        ) : (
          <div className="flex flex-col">
            {filteredPosts.map((post) => (
              <PostRow
                key={post.slug}
                post={post}
                draftLabel={t.blog.draft}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
