import fs from "node:fs";
import path from "node:path";
import type { ProjectItem } from "@/lib/site";

export const PROJECTS_FILE = path.join(process.cwd(), "content", "projects.json");

function ensureContentDir() {
  const dir = path.dirname(PROJECTS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getAllProjects(): ProjectItem[] {
  ensureContentDir();
  if (!fs.existsSync(PROJECTS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(PROJECTS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ProjectItem[]) : [];
  } catch {
    return [];
  }
}

export function saveProjectsLocally(projects: ProjectItem[]): void {
  ensureContentDir();
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2) + "\n", "utf8");
}

export function serializeProjectsJson(projects: ProjectItem[]): string {
  return JSON.stringify(projects, null, 2) + "\n";
}
