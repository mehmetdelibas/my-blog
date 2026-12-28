import React from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import { MDXComponents } from "@/components/MDXComponents";

export const MDX_OPTIONS = {
  mdxOptions: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      [
        rehypePrettyCode,
        {
          theme: {
            dark: "github-dark-dimmed",
            light: "github-light",
          },
          keepBackground: false,
        },
      ] as [typeof rehypePrettyCode, { theme: { dark: string; light: string }; keepBackground: boolean }],
    ],
  },
};

export function renderMdxContent(source: string): React.ReactNode {
  const trimmed = source.trim();
  if (!trimmed) return null;

  return (
    <MDXRemote
      source={trimmed}
      components={MDXComponents}
      options={MDX_OPTIONS}
    />
  );
}
