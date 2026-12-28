import type { Metadata } from "next";
import { AdminClient } from "@/components/AdminClient";
import { isAuthenticated } from "@/lib/auth";
import { isGitHubMode } from "@/lib/github";

export const metadata: Metadata = {
  title: "Stüdyo",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAuthenticated();
  const storageMode = isGitHubMode() ? "github" : "local";

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      initialStorageMode={storageMode}
    />
  );
}
