import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";

export const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export interface PostFrontmatter {
  title: string;
  publishedAt: string; // YYYY-MM-DD
  summary: string;
  tags: string[];
  draft: boolean;
}

export interface PostMeta extends PostFrontmatter {
  slug: string;
  readingTimeMinutes: number;
}

export interface Post extends PostMeta {
  content: string;
}

function ensurePostsDir() {
  if (!fs.existsSync(POSTS_DIR)) {
    fs.mkdirSync(POSTS_DIR, { recursive: true });
  }
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseDate(raw: unknown): string {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10);
  }
  if (typeof raw === "string" && raw.trim().length > 0) {
    const trimmed = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      return trimmed.slice(0, 10);
    }
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10);
}

function parseTags(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  return [];
}

export function parsePostFile(fileName: string, raw: string): Post {
  const slug = fileName.replace(/\.mdx?$/, "");
  const { data, content } = matter(raw);
  const stats = readingTime(content);

  return {
    slug,
    title:
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : slug,
    publishedAt: parseDate(data.publishedAt),
    summary:
      typeof data.summary === "string" ? data.summary.trim() : "",
    tags: parseTags(data.tags),
    draft: Boolean(data.draft),
    readingTimeMinutes: Math.max(1, Math.ceil(stats.minutes)),
    content,
  };
}

export function getAllPosts(options?: { includeDrafts?: boolean }): Post[] {
  ensurePostsDir();
  const includeDrafts = options?.includeDrafts ?? false;
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));

  const posts = files.map((fileName) => {
    const fullPath = path.join(POSTS_DIR, fileName);
    const raw = fs.readFileSync(fullPath, "utf8");
    return parsePostFile(fileName, raw);
  });

  const filtered = includeDrafts ? posts : posts.filter((p) => !p.draft);

  return filtered.sort((a, b) => {
    if (a.publishedAt !== b.publishedAt) {
      return a.publishedAt < b.publishedAt ? 1 : -1;
    }
    return a.slug < b.slug ? 1 : -1;
  });
}

export function getAllPostMeta(options?: { includeDrafts?: boolean }): PostMeta[] {
  return getAllPosts(options).map(({ content: _content, ...meta }) => meta);
}

export function getAllTags(): string[] {
  const tagSet = new Set<string>();
  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      tagSet.add(tag);
    }
  }
  return Array.from(tagSet).sort((a, b) => a.localeCompare(b, "tr"));
}

export function getPostBySlug(
  slug: string,
  options?: { includeDrafts?: boolean }
): Post | null {
  ensurePostsDir();
  const safeSlug = path.basename(slug);
  const mdxPath = path.join(POSTS_DIR, `${safeSlug}.mdx`);
  const mdPath = path.join(POSTS_DIR, `${safeSlug}.md`);

  const target = fs.existsSync(mdxPath)
    ? mdxPath
    : fs.existsSync(mdPath)
    ? mdPath
    : null;

  if (!target) return null;

  const raw = fs.readFileSync(target, "utf8");
  const post = parsePostFile(path.basename(target), raw);

  if (post.draft && !options?.includeDrafts) {
    return null;
  }

  return post;
}

export function getAdjacentPosts(slug: string): {
  previous: PostMeta | null;
  next: PostMeta | null;
} {
  const posts = getAllPostMeta();
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) return { previous: null, next: null };

  // Posts are ordered newest -> oldest
  // "previous" = older post, "next" = newer post
  return {
    previous: index < posts.length - 1 ? posts[index + 1] : null,
    next: index > 0 ? posts[index - 1] : null,
  };
}

export function serializePostMdx(
  frontmatter: PostFrontmatter,
  content: string
): string {
  const normalizedData = {
    title: frontmatter.title.trim(),
    publishedAt: parseDate(frontmatter.publishedAt),
    summary: frontmatter.summary.trim(),
    tags: parseTags(frontmatter.tags),
    draft: Boolean(frontmatter.draft),
  };

  return matter.stringify(content.trimStart(), normalizedData);
}

export function savePostLocally(slug: string, mdxContent: string): string {
  ensurePostsDir();
  const cleanSlug = sanitizeSlug(slug);
  if (!cleanSlug) {
    throw new Error("Invalid slug");
  }
  const filePath = path.join(POSTS_DIR, `${cleanSlug}.mdx`);
  fs.writeFileSync(filePath, mdxContent, "utf8");
  return filePath;
}

export function deletePostLocally(slug: string): boolean {
  ensurePostsDir();
  const cleanSlug = sanitizeSlug(slug);
  const mdxPath = path.join(POSTS_DIR, `${cleanSlug}.mdx`);
  const mdPath = path.join(POSTS_DIR, `${cleanSlug}.md`);
  if (fs.existsSync(mdxPath)) {
    fs.unlinkSync(mdxPath);
    return true;
  }
  if (fs.existsSync(mdPath)) {
    fs.unlinkSync(mdPath);
    return true;
  }
  return false;
}
