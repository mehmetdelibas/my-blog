import type { Metadata } from "next";
import { ProjectsClient } from "@/components/ProjectsClient";

export const metadata: Metadata = {
  title: "Projeler",
  description: "Seçili projeler, mimari notlar ve kullanılan teknolojiler.",
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}
