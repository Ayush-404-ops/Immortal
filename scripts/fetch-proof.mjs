import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const projectsFile = path.join(rootDir, "src", "data", "projects.ts");
const outFile = path.join(rootDir, "src", "data", "proof.generated.json");

function extractRepoSlugs(source) {
  return [...source.matchAll(/repoSlug:\s*"([^"]+)"/g)].map((m) => m[1]);
}

async function fetchJson(url, token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "immortal-portfolio-proof-fetcher",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

async function main() {
  const source = fs.readFileSync(projectsFile, "utf8");
  const slugs = extractRepoSlugs(source);
  const token = process.env.GITHUB_TOKEN;

  let previous = { generatedAt: null, repos: {} };
  if (fs.existsSync(outFile)) {
    try {
      previous = JSON.parse(fs.readFileSync(outFile, "utf8"));
    } catch {
      // ignore invalid previous file
    }
  }

  const nextRepos = { ...(previous.repos || {}) };
  let updated = 0;

  for (const slug of slugs) {
    try {
      const repo = await fetchJson(
        `https://api.github.com/repos/${slug}`,
        token
      );
      const languagesObj = await fetchJson(
        `https://api.github.com/repos/${slug}/languages`,
        token
      );
      let ciConclusion = null;
      let ciWorkflowName = undefined;

      try {
        const runs = await fetchJson(
          `https://api.github.com/repos/${slug}/actions/runs?branch=${encodeURIComponent(repo.default_branch)}&per_page=1`,
          token
        );
        const latest = runs.workflow_runs?.[0];
        if (latest) {
          ciConclusion = latest.conclusion || latest.status || null;
          ciWorkflowName = latest.name;
        }
      } catch {
        // Actions endpoint may have zero runs
      }

      nextRepos[slug] = {
        repoSlug: slug,
        pushedAt: repo.pushed_at,
        defaultBranch: repo.default_branch,
        languages: Object.keys(languagesObj),
        ciConclusion,
        ciWorkflowName,
        htmlUrl: repo.html_url,
      };
      updated++;
      console.log(`Fetched proof for ${slug}`);
    } catch (err) {
      console.warn(`Keeping cached proof for ${slug}: ${err.message}`);
    }
  }

  if (updated > 0) {
    fs.writeFileSync(
      outFile,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          repos: nextRepos,
        },
        null,
        2
      ) + "\n",
      "utf8"
    );
  } else {
    console.log("No repositories updated; existing proof.generated.json preserved.");
  }
}

main();
