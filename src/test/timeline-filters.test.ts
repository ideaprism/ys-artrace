import { describe, expect, it } from "vitest";

import { normalizeArtworkInput } from "@/lib/portfolio/store";
import {
  ARTWORK_TYPE_OPTIONS,
  SCHOOL_STAGE_OPTIONS,
  filterArtworksForTimeline,
  normalizeStageRange,
  selectStageByButton,
  toggleArtworkTypeFilter,
} from "@/lib/portfolio/timeline-filters";

describe("timeline filters", () => {
  const artworks = [
    normalizeArtworkInput({
      id: "elementary-drawing",
      title: "초등 소묘",
      schoolStage: "초등학교",
      artworkType: "소묘",
    }),
    normalizeArtworkInput({
      id: "middle-painting",
      title: "중2 서양화",
      schoolStage: "중2",
      artworkType: "서양화",
    }),
    normalizeArtworkInput({
      id: "high-sculpture",
      title: "고2 조소",
      schoolStage: "고2 1학기",
      artworkType: "조소",
    }),
  ];

  it("keeps the requested school stages in order", () => {
    expect(SCHOOL_STAGE_OPTIONS).toEqual([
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
    ]);
  });

  it("normalizes handle ranges as stage boundaries without collapsing both handles", () => {
    expect(normalizeStageRange([6, 2])).toEqual([2, 6]);
    expect(normalizeStageRange([-2, 40])).toEqual([0, SCHOOL_STAGE_OPTIONS.length]);
    expect(normalizeStageRange([6, 6])).toEqual([6, 7]);
    expect(normalizeStageRange([10, 10])).toEqual([9, 10]);
  });

  it("uses one button click for a single school stage and a second click for a range", () => {
    const first = selectStageByButton({ range: [0, SCHOOL_STAGE_OPTIONS.length], anchor: null }, 6);
    expect(first).toEqual({ range: [6, 7], anchor: 6 });

    const second = selectStageByButton(first, 9);
    expect(second).toEqual({ range: [6, 10], anchor: null });

    const leftwardFirst = selectStageByButton({ range: [0, SCHOOL_STAGE_OPTIONS.length], anchor: null }, 6);
    const leftwardSecond = selectStageByButton(leftwardFirst, 4);
    expect(leftwardSecond).toEqual({ range: [4, 7], anchor: null });

    const restarted = selectStageByButton(second, 2);
    expect(restarted).toEqual({ range: [2, 3], anchor: 2 });
  });

  it("filters artworks by school boundary range and multiple artwork types", () => {
    const filtered = filterArtworksForTimeline(artworks, {
      stageRange: [1, 7],
      artworkTypes: ["서양화", "조소"],
    });

    expect(filtered.map((artwork) => artwork.id)).toEqual(["middle-painting", "high-sculpture"]);
  });

  it("treats an empty artwork type filter as all types and toggles selected types", () => {
    expect(
      filterArtworksForTimeline(artworks, {
        stageRange: [0, SCHOOL_STAGE_OPTIONS.length],
        artworkTypes: [],
      }).map((artwork) => artwork.id),
    ).toEqual(["elementary-drawing", "middle-painting", "high-sculpture"]);

    expect(toggleArtworkTypeFilter([], "소묘")).toEqual(["소묘"]);
    expect(toggleArtworkTypeFilter(["소묘"], "조소")).toEqual(["소묘", "조소"]);
    expect(toggleArtworkTypeFilter(["소묘", "조소"], "소묘")).toEqual(["조소"]);
  });

  it("supports all requested artwork type buttons", () => {
    expect(ARTWORK_TYPE_OPTIONS).toEqual(["소묘", "서양화", "동양화", "조소", "기타"]);
  });
});
