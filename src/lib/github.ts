export interface GitHubConfig {
  token: string;
  repo: string; // owner/repo
  branch: string;
}

export function getGitHubConfig(): GitHubConfig | null {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";

  if (!token || !repo || !repo.includes("/")) {
    return null;
  }

  return { token, repo, branch };
}

export function isGitHubMode(): boolean {
  return getGitHubConfig() !== null;
}

async function fetchGitHubFileSha(
  config: GitHubConfig,
  filePath: string
): Promise<string | null> {
  const url = `https://api.github.com/repos/${config.repo}/contents/${filePath}?ref=${encodeURIComponent(
    config.branch
  )}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub lookup failed (${response.status}): ${text}`);
  }

  const data = (await response.json()) as { sha?: string };
  return data.sha ?? null;
}

export async function upsertPostOnGitHub(params: {
  slug: string;
  content: string;
  message: string;
}): Promise<{ path: string; commitUrl?: string }> {
  const config = getGitHubConfig();
  if (!config) {
    throw new Error("GitHub Contents API is not configured.");
  }

  const filePath = `content/posts/${params.slug}.mdx`;
  const existingSha = await fetchGitHubFileSha(config, filePath);

  const url = `https://api.github.com/repos/${config.repo}/contents/${filePath}`;
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify({
      message: params.message,
      content: Buffer.from(params.content, "utf8").toString("base64"),
      branch: config.branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub commit failed (${response.status}): ${text}`);
  }

  const data = (await response.json()) as {
    commit?: { html_url?: string };
  };

  return {
    path: filePath,
    commitUrl: data.commit?.html_url,
  };
}

export async function deletePostOnGitHub(params: {
  slug: string;
  message: string;
}): Promise<void> {
  const config = getGitHubConfig();
  if (!config) {
    throw new Error("GitHub Contents API is not configured.");
  }

  const filePath = `content/posts/${params.slug}.mdx`;
  const existingSha = await fetchGitHubFileSha(config, filePath);
  if (!existingSha) {
    return;
  }

  const url = `https://api.github.com/repos/${config.repo}/contents/${filePath}`;
  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify({
      message: params.message,
      sha: existingSha,
      branch: config.branch,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub delete failed (${response.status}): ${text}`);
  }
}
