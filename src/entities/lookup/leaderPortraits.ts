import { cdnImage } from "@/entities/data/cdnImage";
import { getLeaderById } from "@/entities/lookup/leaders";

export function getLeaderPortraitUrl(leaderId: string): string | undefined {
  const visited = new Set<string>();
  let currentId = leaderId.toLowerCase();

  while (!visited.has(currentId)) {
    visited.add(currentId);
    const leader = getLeaderById(currentId);
    if (leader?.portraitPath) return cdnImage(leader.portraitPath);

    const replacement = leader?.homebrewReplacesID;
    if (!replacement) return undefined;
    currentId = replacement.toLowerCase();
  }

  return undefined;
}
