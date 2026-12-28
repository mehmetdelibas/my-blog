import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import {
  isGitHubMode,
  readFileFromGitHub,
  upsertFileOnGitHub,
} from "@/lib/github";
import { sanitizeSlug } from "@/lib/posts";
import {
  getAllProjects,
  saveProjectsLocally,
  serializeProjectsJson,
} from "@/lib/projects";
import type { ProjectItem } from "@/lib/site";

export const dynamic = "force-dynamic";

const GITHUB_PROJECTS_PATH = "content/projects.json";

async function loadCurrentProjects(): Promise<ProjectItem[]> {
  if (isGitHubMode()) {
    const raw = await readFileFromGitHub(GITHUB_PROJECTS_PATH);
    if (!raw) return getAllProjects();
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as ProjectItem[]) : [];
    } catch {
      return [];
    }
  }
  return getAllProjects();
}

export async function GET() {
  const authed = await isAuthenticated();
  const githubMode = isGitHubMode();

  if (authed && githubMode) {
    try {
      const projects = await loadCurrentProjects();
      return NextResponse.json({ projects, storageMode: "github" });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to read projects from GitHub.";
      return NextResponse.json({
        projects: getAllProjects(),
        storageMode: "github",
        warning: message,
      });
    }
  }

  return NextResponse.json({
    projects: getAllProjects(),
    storageMode: githubMode ? "github" : "local",
  });
}

interface SaveProjectPayload {
  originalSlug?: string;
  slug?: string;
  title?: string;
  year?: string;
  summaryTr?: string;
  summaryEn?: string;
  architectureTr?: string;
  architectureEn?: string;
  stack?: string[] | string;
  status?: "active" | "shipped" | "wip";
  repoUrl?: string;
  demoUrl?: string;
}

export async function POST(request: Request) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as SaveProjectPayload;
    const title = body.title?.trim() || "";
    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const slug = sanitizeSlug(body.slug?.trim() || title);
    if (!slug) {
      return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
    }

    const stack = Array.isArray(body.stack)
      ? body.stack.map((s) => String(s).trim()).filter(Boolean)
      : typeof body.stack === "string"
      ? body.stack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const summaryTr = body.summaryTr?.trim() || "";
    const summaryEn = body.summaryEn?.trim() || summaryTr;
    const architectureTr = body.architectureTr?.trim() || "";
    const architectureEn = body.architectureEn?.trim() || architectureTr;

    const status: ProjectItem["status"] =
      body.status === "shipped" || body.status === "wip" ? body.status : "active";

    const current = await loadCurrentProjects();
    const matchSlug = body.originalSlug
      ? sanitizeSlug(body.originalSlug)
      : slug;
    const existingIndex = current.findIndex(
      (p) => p.slug === matchSlug || p.slug === slug
    );

    const existing = existingIndex >= 0 ? current[existingIndex] : null;

    const nextItem: ProjectItem = {
      slug,
      title,
      year: body.year?.trim() || String(new Date().getFullYear()),
      summary: { tr: summaryTr, en: summaryEn },
      architecture: { tr: architectureTr, en: architectureEn },
      highlights: existing?.highlights ?? { tr: [], en: [] },
      stack,
      status,
      ...(body.repoUrl?.trim() ? { repoUrl: body.repoUrl.trim() } : {}),
      ...(body.demoUrl?.trim() ? { demoUrl: body.demoUrl.trim() } : {}),
    };

    const nextList = [...current];
    if (existingIndex >= 0) {
      nextList[existingIndex] = nextItem;
    } else {
      nextList.unshift(nextItem);
    }

    const serialized = serializeProjectsJson(nextList);

    if (isGitHubMode()) {
      const result = await upsertFileOnGitHub({
        filePath: GITHUB_PROJECTS_PATH,
        content: serialized,
        message: `project: ${title}`,
      });
      return NextResponse.json({
        ok: true,
        project: nextItem,
        projects: nextList,
        mode: "github",
        commitUrl: result.commitUrl,
      });
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "Canlıda (Vercel) proje kaydetmek için GITHUB_TOKEN ve GITHUB_REPO ortam değişkenlerini eklemelisin.",
        },
        { status: 503 }
      );
    }

    saveProjectsLocally(nextList);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);

    return NextResponse.json({
      ok: true,
      project: nextItem,
      projects: nextList,
      mode: "local",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save project";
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

    const current = await loadCurrentProjects();
    const nextList = current.filter((p) => p.slug !== slug);
    if (nextList.length === current.length) {
      return NextResponse.json(
        { error: `Project "${slug}" not found.` },
        { status: 404 }
      );
    }

    const serialized = serializeProjectsJson(nextList);

    if (isGitHubMode()) {
      const result = await upsertFileOnGitHub({
        filePath: GITHUB_PROJECTS_PATH,
        content: serialized,
        message: `delete project: ${slug}`,
      });
      return NextResponse.json({
        ok: true,
        slug,
        projects: nextList,
        mode: "github",
        commitUrl: result.commitUrl,
      });
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "Canlıda (Vercel) proje silmek için GITHUB_TOKEN ve GITHUB_REPO ortam değişkenlerini eklemelisin.",
        },
        { status: 503 }
      );
    }

    saveProjectsLocally(nextList);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);

    return NextResponse.json({
      ok: true,
      slug,
      projects: nextList,
      mode: "local",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete project";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
