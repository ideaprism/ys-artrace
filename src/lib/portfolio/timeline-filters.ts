// 성장 타임라인의 학령 범위와 작품 유형 필터를 다룹니다.
import type { Artwork, ArtworkType, SchoolStage } from "@/lib/portfolio/types";

export const SCHOOL_STAGE_OPTIONS = [
  "초등학교",
  "중1",
  "중2",
  "중3",
  "고1 1학기",
  "고1 2학기",
  "고2 1학기",
  "고2 2학기",
  "고3 1학기",
  "고3 2학기",
] as const satisfies readonly SchoolStage[];

export const ARTWORK_TYPE_OPTIONS = ["소묘", "서양화", "동양화", "조소", "기타"] as const satisfies readonly ArtworkType[];

export type StageRange = [number, number];
export type TimelineArtworkTypeFilter = ArtworkType[];

export interface StageButtonSelection {
  range: StageRange;
  anchor: number | null;
}

export interface TimelineFilters {
  stageRange: StageRange;
  artworkTypes: TimelineArtworkTypeFilter;
}

function clampBoundary(value: number): number {
  return Math.min(Math.max(Math.round(value), 0), SCHOOL_STAGE_OPTIONS.length);
}

function clampStageIndex(value: number): number {
  return Math.min(Math.max(Math.round(value), 0), SCHOOL_STAGE_OPTIONS.length - 1);
}

export function normalizeStageRange(range: StageRange): StageRange {
  const first = clampBoundary(range[0]);
  const second = clampBoundary(range[1]);
  const start = Math.min(first, second);
  const end = Math.max(first, second);

  if (start !== end) {
    return [start, end];
  }

  if (end >= SCHOOL_STAGE_OPTIONS.length) {
    return [SCHOOL_STAGE_OPTIONS.length - 1, SCHOOL_STAGE_OPTIONS.length];
  }

  return [start, start + 1];
}

export function selectStageByButton(selection: StageButtonSelection, clickedIndex: number): StageButtonSelection {
  const stage = clampStageIndex(clickedIndex);
  const [start, end] = normalizeStageRange(selection.range);
  const hasSingleStage = end - start === 1;

  if (selection.anchor === null || !hasSingleStage) {
    return {
      range: [stage, stage + 1],
      anchor: stage,
    };
  }

  if (selection.anchor === stage) {
    return {
      range: [stage, stage + 1],
      anchor: stage,
    };
  }

  return {
    range: [Math.min(selection.anchor, stage), Math.max(selection.anchor, stage) + 1],
    anchor: null,
  };
}

export function toggleArtworkTypeFilter(
  current: TimelineArtworkTypeFilter,
  artworkType: ArtworkType,
): TimelineArtworkTypeFilter {
  if (current.includes(artworkType)) {
    return current.filter((type) => type !== artworkType);
  }

  return [...current, artworkType];
}

export function stageIndex(stage: SchoolStage): number {
  return SCHOOL_STAGE_OPTIONS.indexOf(stage);
}

export function isSchoolStage(value: unknown): value is SchoolStage {
  return typeof value === "string" && SCHOOL_STAGE_OPTIONS.includes(value as SchoolStage);
}

export function isArtworkType(value: unknown): value is ArtworkType {
  return typeof value === "string" && ARTWORK_TYPE_OPTIONS.includes(value as ArtworkType);
}

export function filterArtworksForTimeline(artworks: Artwork[], filters: TimelineFilters): Artwork[] {
  const [start, end] = normalizeStageRange(filters.stageRange);

  return artworks.filter((artwork) => {
    const artworkStageIndex = stageIndex(artwork.schoolStage);
    const matchesStage = artworkStageIndex >= start && artworkStageIndex < end;
    const matchesType = filters.artworkTypes.length === 0 || filters.artworkTypes.includes(artwork.artworkType);

    return matchesStage && matchesType;
  });
}
