import { describe, expect, it } from "vitest";

import {
  createEmptyPortfolio,
  filterPortfolioForRole,
  normalizeArtworkInput,
  upsertArtwork,
} from "@/lib/portfolio/store";

describe("portfolio store", () => {
  it("creates an empty portable index", () => {
    const index = createEmptyPortfolio("2026-05-30T00:00:00.000Z");

    expect(index.schemaVersion).toBe(1);
    expect(index.artworks).toEqual([]);
    expect(index.curationSets).toEqual([]);
    expect(index.updatedAt).toBe("2026-05-30T00:00:00.000Z");
  });

  it("hides draft artworks from viewers but keeps them for admins", () => {
    const index = createEmptyPortfolio("2026-05-30T00:00:00.000Z");
    index.artworks = [
      normalizeArtworkInput({ id: "published", title: "완성작", status: "published" }),
      normalizeArtworkInput({ id: "draft", title: "준비작", status: "draft" }),
    ];

    expect(filterPortfolioForRole(index, "viewer").artworks.map((art) => art.id)).toEqual([
      "published",
    ]);
    expect(filterPortfolioForRole(index, "admin").artworks.map((art) => art.id)).toEqual([
      "published",
      "draft",
    ]);
  });

  it("removes draft artworks from viewer curation sets", () => {
    const index = createEmptyPortfolio("2026-05-30T00:00:00.000Z");
    index.artworks = [
      normalizeArtworkInput({ id: "published", title: "완성작", status: "published" }),
      normalizeArtworkInput({ id: "draft", title: "준비작", status: "draft" }),
    ];
    index.curationSets = [
      {
        id: "curation-school",
        title: "학교용",
        description: "",
        artworkIds: ["published", "draft"],
        createdAt: "2026-05-30T00:00:00.000Z",
        updatedAt: "2026-05-30T00:00:00.000Z",
      },
    ];

    expect(filterPortfolioForRole(index, "viewer").curationSets[0].artworkIds).toEqual([
      "published",
    ]);
  });

  it("upserts artwork metadata without losing existing images", () => {
    const index = createEmptyPortfolio("2026-05-30T00:00:00.000Z");
    const first = normalizeArtworkInput({
      id: "light-study",
      title: "빛 연구",
      images: [{ id: "main", kind: "final", pathname: "artworks/light-study/main.webp" }],
    });
    const second = normalizeArtworkInput({
      id: "light-study",
      title: "빛 연구 수정",
      status: "published",
    });

    const withFirst = upsertArtwork(index, first, "2026-05-30T01:00:00.000Z");
    const withSecond = upsertArtwork(withFirst, second, "2026-05-30T02:00:00.000Z");

    expect(withSecond.artworks).toHaveLength(1);
    expect(withSecond.artworks[0].title).toBe("빛 연구 수정");
    expect(withSecond.artworks[0].images).toEqual(first.images);
    expect(withSecond.updatedAt).toBe("2026-05-30T02:00:00.000Z");
  });
});
