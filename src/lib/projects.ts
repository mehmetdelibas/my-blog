import fs from "node:fs";
import path from "node:path";
import { sanitizeSlug } from "@/lib/posts";
import type { ProjectItem } from "@/lib/site";

export const PROJECTS_FILE = path.join(process.cwd(), "content", "projects.json");

function ensureContentDir() {
  const dir = path.dirname(PROJECTS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function normalizeProject(raw: ProjectItem): ProjectItem {
  const fallbackSlug = sanitizeSlug(raw.slug || raw.title || "project");
  return {
    ...raw,
    slug: fallbackSlug || "project",
    summary: {
      tr: raw.summary?.tr ?? "",
      en: raw.summary?.en ?? raw.summary?.tr ?? "",
    },
    architecture: {
      tr: raw.architecture?.tr ?? "",
      en: raw.architecture?.en ?? raw.architecture?.tr ?? "",
    },
    highlights: {
      tr: Array.isArray(raw.highlights?.tr) ? raw.highlights.tr : [],
      en: Array.isArray(raw.highlights?.en) ? raw.highlights.en : [],
    },
    stack: Array.isArray(raw.stack) ? raw.stack : [],
  };
}

export function getAllProjects(): ProjectItem[] {
  ensureContentDir();
  if (!fs.existsSync(PROJECTS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(PROJECTS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as ProjectItem[]).map(normalizeProject)
      : [];
  } catch {
    return [];
  }
}

export function getProjectBySlug(slug: string): ProjectItem | null {
  const normalized = sanitizeSlug(slug);
  const projects = getAllProjects();
  return (
    projects.find((p) => p.slug === slug || p.slug === normalized) ?? null
  );
}

export function getAdjacentProjects(slug: string): {
  previous: ProjectItem | null;
  next: ProjectItem | null;
} {
  const projects = getAllProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return { previous: null, next: null };

  return {
    previous: index > 0 ? projects[index - 1] : null,
    next: index < projects.length - 1 ? projects[index + 1] : null,
  };
}

export function saveProjectsLocally(projects: ProjectItem[]): void {
  ensureContentDir();
  fs.writeFileSync(
    PROJECTS_FILE,
    JSON.stringify(projects, null, 2) + "\n",
    "utf8"
  );
}

export function serializeProjectsJson(projects: ProjectItem[]): string {
  return JSON.stringify(projects, null, 2) + "\n";
}
