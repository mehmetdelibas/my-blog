import { HomeClient } from "@/components/HomeClient";
import { getAllPostMeta } from "@/lib/posts";
import { getAllProjects } from "@/lib/projects";

export default function HomePage() {
  const latestPosts = getAllPostMeta().slice(0, 5);
  const projects = getAllProjects();
  return <HomeClient latestPosts={latestPosts} projects={projects} />;
}
