import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import {
  deletePostOnGitHub,
  isGitHubMode,
  upsertPostOnGitHub,
} from "@/lib/github";
import {
  deletePostLocally,
  getAllPosts,
  sanitizeSlug,
  savePostLocally,
  serializePostMdx,
} from "@/lib/posts";

export async function GET() {
  const authed = await isAuthenticated();
  const posts = getAllPosts({ includeDrafts: authed });
  return NextResponse.json({
    posts: authed
      ? posts
      : posts.map(({ content: _content, ...meta }) => meta),
    storageMode: isGitHubMode() ? "github" : "local",
  });
}

interface SavePostPayload {
  title?: string;
  slug?: string;
  publishedAt?: string;
  summary?: string;
  tags?: string[] | string;
  draft?: boolean;
  content?: string;
}

export async function POST(request: Request) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as SavePostPayload;
    const title = body.title?.trim() || "";
    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const publishedAt =
      body.publishedAt?.trim() || new Date().toISOString().slice(0, 10);
    const rawSlug = body.slug?.trim() || `${publishedAt}-${title}`;
    const slug = sanitizeSlug(rawSlug);
    if (!slug) {
      return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean)
      : typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const mdx = serializePostMdx(
      {
        title,
        publishedAt,
        summary: body.summary?.trim() || "",
        tags,
        draft: Boolean(body.draft),
      },
      body.content ?? ""
    );

    if (isGitHubMode()) {
      const result = await upsertPostOnGitHub({
        slug,
        content: mdx,
        message: `post: ${title}`,
      });
      return NextResponse.json({
        ok: true,
        slug,
        mode: "github",
        path: result.path,
        commitUrl: result.commitUrl,
      });
    }

    savePostLocally(slug, mdx);
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);

    return NextResponse.json({
      ok: true,
      slug,
      mode: "local",
      path: `content/posts/${slug}.mdx`,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const rawSlug = searchParams.get("slug") || "";
    const slug = sanitizeSlug(rawSlug);
    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    if (isGitHubMode()) {
      await deletePostOnGitHub({
        slug,
        message: `delete post: ${slug}`,
      });
      return NextResponse.json({ ok: true, slug, mode: "github" });
    }

    const deleted = deletePostLocally(slug);
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);

    return NextResponse.json({ ok: deleted, slug, mode: "local" });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
