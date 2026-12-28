import type { Metadata } from "next";
import { ProjectsClient, type RenderedProject } from "@/components/ProjectsClient";
import { renderMdxContent } from "@/lib/mdx";
import { getAllProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projeler",
  description: "Seçili projeler, mimari notlar ve kullanılan teknolojiler.",
};

export default function ProjectsPage() {
  const rawProjects = getAllProjects();

  const projects: RenderedProject[] = rawProjects.map((project) => ({
    ...project,
    renderedArchitecture: {
      tr: renderMdxContent(project.architecture.tr || ""),
      en: renderMdxContent(
        project.architecture.en || project.architecture.tr || ""
      ),
    },
  }));

  return <ProjectsClient projects={projects} />;
}
