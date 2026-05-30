// 큐레이션 세트를 정규화하고 저장 목록을 갱신합니다.
import type { CurationSet, CurationSetInput } from "@/lib/portfolio/types";

const TITLE_ID_HINTS: Record<string, string> = {
  입시용: "admission",
  학교용: "school",
  학원용: "academy",
  가족용: "family",
  발표용: "presentation",
};

function toCurationId(title: string): string {
  const normalizedTitle = title.trim();
  const hinted = TITLE_ID_HINTS[normalizedTitle];

  if (hinted) {
    return `curation-${hinted}`;
  }

  const slug = normalizedTitle
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `curation-${slug || "untitled"}`;
}

export function sanitizeCurationSet(
  input: CurationSetInput,
  availableArtworkIds: Set<string>,
  timestamp = new Date().toISOString(),
): CurationSet {
  const title = input.title.trim() || "새 큐레이션";
  const uniqueIds = Array.from(new Set(input.artworkIds)).filter((id) => availableArtworkIds.has(id));

  return {
    id: input.id?.trim() || toCurationId(title),
    title,
    description: input.description?.trim() ?? "",
    artworkIds: uniqueIds,
    createdAt: input.createdAt || timestamp,
    updatedAt: timestamp,
  };
}

export function saveCurationSet(
  sets: CurationSet[],
  input: CurationSetInput,
  availableArtworkIds: Set<string>,
  timestamp = new Date().toISOString(),
): CurationSet[] {
  const next = sanitizeCurationSet(input, availableArtworkIds, timestamp);
  const existing = sets.find((set) => set.id === next.id);
  const merged = existing ? { ...next, createdAt: existing.createdAt } : next;

  return existing ? sets.map((set) => (set.id === next.id ? merged : set)) : [...sets, merged];
}

export function filterCurationSetsForArtworks(
  sets: CurationSet[] = [],
  availableArtworkIds: Set<string>,
): CurationSet[] {
  return sets
    .map((set) => ({
      ...set,
      artworkIds: set.artworkIds.filter((id) => availableArtworkIds.has(id)),
    }))
    .filter((set) => set.artworkIds.length > 0);
}
