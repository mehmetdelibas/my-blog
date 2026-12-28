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

export async function upsertFileOnGitHub(params: {
  filePath: string;
  content: string;
  message: string;
}): Promise<{ path: string; commitUrl?: string }> {
  const config = getGitHubConfig();
  if (!config) {
    throw new Error("GitHub Contents API is not configured.");
  }

  const existingSha = await fetchGitHubFileSha(config, params.filePath);

  const url = `https://api.github.com/repos/${config.repo}/contents/${params.filePath}`;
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
    path: params.filePath,
    commitUrl: data.commit?.html_url,
  };
}

export async function readFileFromGitHub(filePath: string): Promise<string | null> {
  const config = getGitHubConfig();
  if (!config) {
    throw new Error("GitHub Contents API is not configured.");
  }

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
    throw new Error(`GitHub read failed (${response.status}): ${text}`);
  }

  const data = (await response.json()) as { content?: string };
  if (!data.content) return null;

  return Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf8");
}

export async function upsertPostOnGitHub(params: {
  slug: string;
  content: string;
  message: string;
}): Promise<{ path: string; commitUrl?: string }> {
  return upsertFileOnGitHub({
    filePath: `content/posts/${params.slug}.mdx`,
    content: params.content,
    message: params.message,
  });
}

export async function listPostsFromGitHub(): Promise<
  Array<{ fileName: string; content: string }>
> {
  const config = getGitHubConfig();
  if (!config) {
    throw new Error("GitHub Contents API is not configured.");
  }

  const listUrl = `https://api.github.com/repos/${config.repo}/contents/content/posts?ref=${encodeURIComponent(
    config.branch
  )}`;

  const listResponse = await fetch(listUrl, {
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });

  if (listResponse.status === 404) {
    return [];
  }

  if (!listResponse.ok) {
    const text = await listResponse.text();
    throw new Error(`GitHub list failed (${listResponse.status}): ${text}`);
  }

  const entries = (await listResponse.json()) as Array<{
    name: string;
    path: string;
    type: string;
    download_url: string | null;
  }>;

  const postEntries = entries.filter(
    (entry) =>
      entry.type === "file" &&
      (entry.name.endsWith(".mdx") || entry.name.endsWith(".md"))
  );

  const files = await Promise.all(
    postEntries.map(async (entry) => {
      const fileUrl = `https://api.github.com/repos/${config.repo}/contents/${entry.path}?ref=${encodeURIComponent(
        config.branch
      )}`;
      const res = await fetch(fileUrl, {
        headers: {
          Authorization: `Bearer ${config.token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        cache: "no-store",
      });

      if (!res.ok) {
        return null;
      }

      const data = (await res.json()) as {
        content?: string;
        encoding?: string;
      };

      if (!data.content) return null;

      const decoded = Buffer.from(
        data.content.replace(/\n/g, ""),
        "base64"
      ).toString("utf8");

      return { fileName: entry.name, content: decoded };
    })
  );

  return files.filter(
    (f): f is { fileName: string; content: string } => f !== null
  );
}

export async function deletePostOnGitHub(params: {
  slug: string;
  message: string;
}): Promise<{ path: string; commitUrl?: string }> {
  const config = getGitHubConfig();
  if (!config) {
    throw new Error("GitHub Contents API is not configured.");
  }

  const candidates = [
    `content/posts/${params.slug}.mdx`,
    `content/posts/${params.slug}.md`,
  ];

  let targetPath: string | null = null;
  let existingSha: string | null = null;

  for (const candidate of candidates) {
    const sha = await fetchGitHubFileSha(config, candidate);
    if (sha) {
      targetPath = candidate;
      existingSha = sha;
      break;
    }
  }

  if (!targetPath || !existingSha) {
    throw new Error(
      `Post "${params.slug}" was not found on GitHub (${config.repo}@${config.branch}).`
    );
  }

  const url = `https://api.github.com/repos/${config.repo}/contents/${targetPath}`;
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

  const data = (await response.json()) as {
    commit?: { html_url?: string };
  };

  return {
    path: targetPath,
    commitUrl: data.commit?.html_url,
  };
}
