import type { Metadata } from "next";
import { ProjectsClient } from "@/components/ProjectsClient";
import { getAllProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projeler",
  description: "Seçili projeler, mimari notlar ve kullanılan teknolojiler.",
};

export default function ProjectsPage() {
  const projects = getAllProjects();
  return <ProjectsClient projects={projects} />;
}
