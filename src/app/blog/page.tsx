import type { Metadata } from "next";
import { BlogListClient } from "@/components/BlogListClient";
import { getAllPostMeta, getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Yazılar",
  description:
    "Teknik notlar, mimari kararlar ve kişisel düşünceler arşivi.",
};

export default function BlogPage() {
  const posts = getAllPostMeta();
  const tags = getAllTags();
  return <BlogListClient posts={posts} tags={tags} />;
}
