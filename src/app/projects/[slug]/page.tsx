import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetailClient } from "@/components/ProjectDetailClient";
import { renderMdxContent } from "@/lib/mdx";
import {
  getAdjacentProjects,
  getAllProjects,
  getProjectBySlug,
} from "@/lib/projects";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.summary.tr || project.summary.en,
    openGraph: {
      title: project.title,
      description: project.summary.tr || project.summary.en,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { previous, next } = getAdjacentProjects(project.slug);
  const architectureTr = renderMdxContent(project.architecture.tr || "");
  const architectureEn = renderMdxContent(
    project.architecture.en || project.architecture.tr || ""
  );

  return (
    <ProjectDetailClient
      project={project}
      architectureTr={architectureTr}
      architectureEn={architectureEn}
      previous={previous}
      next={next}
    />
  );
}
