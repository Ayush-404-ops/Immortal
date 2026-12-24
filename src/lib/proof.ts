import rawProof from "../data/proof.generated.json";

export interface RepoProof {
  repoSlug: string;
  pushedAt: string;
  defaultBranch: string;
  languages: string[];
  ciConclusion: "success" | "failure" | "cancelled" | "neutral" | string | null;
  ciWorkflowName?: string;
  htmlUrl: string;
}

interface ProofFile {
  generatedAt: string | null;
  repos: Record<string, RepoProof>;
}

const proofData = rawProof as ProofFile;

export function getRepoProof(repoSlug?: string): RepoProof | null {
  if (!repoSlug) return null;
  return proofData.repos[repoSlug] ?? null;
}

export function getProofSummary(): {
  generatedAt: string | null;
  repoCount: number;
  latestPush: string | null;
} {
  const entries = Object.values(proofData.repos);
  if (entries.length === 0) {
    return {
      generatedAt: proofData.generatedAt,
      repoCount: 0,
      latestPush: null,
    };
  }
  const sorted = [...entries].sort(
    (a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime()
  );
  return {
    generatedAt: proofData.generatedAt,
    repoCount: entries.length,
    latestPush: sorted[0].pushedAt,
  };
}

export function formatDaysAgo(isoDate: string): string {
  const referenceMs = proofData.generatedAt
    ? new Date(proofData.generatedAt).getTime()
    : Date.now();
  const diffMs = referenceMs - new Date(isoDate).getTime();
  const days = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  if (days === 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}
