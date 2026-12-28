import { HomeClient } from "@/components/HomeClient";
import { getAllPostMeta } from "@/lib/posts";

export default function HomePage() {
  const latestPosts = getAllPostMeta().slice(0, 5);
  return <HomeClient latestPosts={latestPosts} />;
}
