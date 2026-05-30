// 포트폴리오 JSON을 정규화하고 역할별로 필터링합니다.
import { sanitizeTheme } from "@/lib/theme/artwork-theme";
import { filterCurationSetsForArtworks } from "./curation";
import { isArtworkType, isSchoolStage } from "./timeline-filters";
import type { Artwork, ArtworkInput, PortfolioIndex, PortfolioRole } from "./types";

const EMPTY_REFLECTION = {
  intent: "",
  process: "",
  feedback: "",
  growth: "",
  interviewPoint: "",
};

function nowIso(): string {
  return new Date().toISOString();
}

function normalizeYear(year?: number): number {
  return Number.isInteger(year) && year! > 1900 ? year! : new Date().getFullYear();
}

export function createEmptyPortfolio(updatedAt = nowIso()): PortfolioIndex {
  return {
    schemaVersion: 1,
    owner: {
      name: "정연주",
      school: "예술고 미술 전공",
      focus: "작품과 성장의 기록",
    },
    updatedAt,
    artworks: [],
    curationSets: [],
  };
}

export function normalizeArtworkInput(input: ArtworkInput): Artwork {
  const timestamp = nowIso();

  return {
    id: input.id.trim(),
    title: input.title.trim(),
    status: input.status === "published" ? "published" : "draft",
    year: normalizeYear(input.year),
    semester: input.semester?.trim() || "",
    schoolStage: isSchoolStage(input.schoolStage) ? input.schoolStage : "고2 1학기",
    artworkType: isArtworkType(input.artworkType) ? input.artworkType : "기타",
    medium: input.medium?.trim() || "",
    size: input.size?.trim() || "",
    tags: Array.isArray(input.tags) ? input.tags.map((tag) => tag.trim()).filter(Boolean) : [],
    summary: input.summary?.trim() || "",
    reflection: {
      ...EMPTY_REFLECTION,
      ...input.reflection,
    },
    images: Array.isArray(input.images) ? input.images : [],
    theme: sanitizeTheme(input.theme),
    relatedArtworkIds: Array.isArray(input.relatedArtworkIds) ? input.relatedArtworkIds : [],
    sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder! : 0,
    createdAt: input.createdAt || timestamp,
    updatedAt: input.updatedAt || timestamp,
  };
}

export function filterPortfolioForRole(index: PortfolioIndex, role: PortfolioRole): PortfolioIndex {
  const artworks =
    role === "admin" ? index.artworks : index.artworks.filter((artwork) => artwork.status === "published");
  const availableArtworkIds = new Set(artworks.map((artwork) => artwork.id));

  return {
    ...index,
    artworks: [...artworks].sort((a, b) => a.sortOrder - b.sortOrder || b.year - a.year),
    curationSets: filterCurationSetsForArtworks(index.curationSets ?? [], availableArtworkIds),
  };
}

export function upsertArtwork(
  index: PortfolioIndex,
  artwork: Artwork,
  updatedAt = nowIso(),
): PortfolioIndex {
  const existing = index.artworks.find((item) => item.id === artwork.id);
  const merged: Artwork = {
    ...existing,
    ...artwork,
    images: artwork.images.length > 0 ? artwork.images : existing?.images ?? [],
    createdAt: existing?.createdAt ?? artwork.createdAt,
    updatedAt,
  };

  const artworks = existing
    ? index.artworks.map((item) => (item.id === artwork.id ? merged : item))
    : [...index.artworks, merged];

  return {
    ...index,
    updatedAt,
    artworks,
  };
}
