import { describe, expect, it } from "vitest";

import {
  filterCurationSetsForArtworks,
  saveCurationSet,
  sanitizeCurationSet,
} from "@/lib/portfolio/curation";

describe("curation sets", () => {
  it("creates a stable curation id from the title", () => {
    const set = sanitizeCurationSet(
      { title: "입시용", artworkIds: ["a", "b", "missing"] },
      new Set(["a", "b"]),
      "2026-05-30T00:00:00.000Z",
    );

    expect(set.id).toBe("curation-admission");
    expect(set.artworkIds).toEqual(["a", "b"]);
  });

  it("upserts curation sets without duplicating ids", () => {
    const sets = saveCurationSet(
      [],
      { title: "학원용", artworkIds: ["a"] },
      new Set(["a", "b"]),
      "2026-05-30T00:00:00.000Z",
    );
    const updated = saveCurationSet(
      sets,
      { id: "curation-academy", title: "학원 상담용", artworkIds: ["b"] },
      new Set(["a", "b"]),
      "2026-05-30T01:00:00.000Z",
    );

    expect(updated).toHaveLength(1);
    expect(updated[0].title).toBe("학원 상담용");
    expect(updated[0].artworkIds).toEqual(["b"]);
    expect(updated[0].updatedAt).toBe("2026-05-30T01:00:00.000Z");
  });

  it("filters saved curation sets to visible artworks", () => {
    const filtered = filterCurationSetsForArtworks(
      [
        {
          id: "curation-school",
          title: "학교용",
          description: "",
          artworkIds: ["published", "draft"],
          createdAt: "2026-05-30T00:00:00.000Z",
          updatedAt: "2026-05-30T00:00:00.000Z",
        },
      ],
      new Set(["published"]),
    );

    expect(filtered[0].artworkIds).toEqual(["published"]);
  });
});
