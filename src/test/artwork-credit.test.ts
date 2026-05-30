import { describe, expect, it } from "vitest";

import { normalizeArtworkInput } from "@/lib/portfolio/store";
import { getArtworkCredit } from "@/lib/portfolio/artwork-credit";

describe("artwork credit", () => {
  it("formats selected artwork author, title, and year-month for the theme header", () => {
    const artwork = normalizeArtworkInput({
      id: "window-study",
      title: "창가의 인물",
      year: 2025,
      createdAt: "2025-11-12T00:00:00.000Z",
    });

    expect(getArtworkCredit("정연주", artwork)).toEqual({
      artist: "정연주",
      title: "창가의 인물",
      date: "2025. 11.",
    });
  });
});
