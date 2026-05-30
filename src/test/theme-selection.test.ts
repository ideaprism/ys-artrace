import { describe, expect, it } from "vitest";

import {
  assignArtworkAsTheme,
  closeArtworkDetail,
  getActiveThemeArtworkId,
  getThemeIntensityForLevel,
  selectArtworkForDetail,
  type ThemeSelectionState,
} from "@/lib/theme/theme-selection";

describe("theme selection state", () => {
  const state: ThemeSelectionState = {
    selectedArtworkId: "desk",
    themeArtworkId: "desk",
    themeLevel: "level-2",
    detailOpen: false,
  };

  it("opens detail while keeping the fixed theme artwork when another timeline artwork is clicked", () => {
    const next = selectArtworkForDetail(state, "plaster");

    expect(next.selectedArtworkId).toBe("plaster");
    expect(next.themeArtworkId).toBe("desk");
    expect(next.detailOpen).toBe(true);
    expect(getActiveThemeArtworkId(next)).toBe("desk");
  });

  it("changes the fixed theme only through the explicit theme action", () => {
    const next = assignArtworkAsTheme(state, "plaster");

    expect(next.selectedArtworkId).toBe("desk");
    expect(next.themeArtworkId).toBe("plaster");
    expect(next.themeLevel).toBe("level-3");
  });

  it("does not expose an active theme artwork while theme is switched off", () => {
    expect(getActiveThemeArtworkId({ ...state, themeLevel: "off" })).toBeUndefined();
  });

  it("maps the four-step switch into off plus three visual intensities", () => {
    expect(getThemeIntensityForLevel("off")).toBeUndefined();
    expect(getThemeIntensityForLevel("level-1")).toBe("subtle");
    expect(getThemeIntensityForLevel("level-2")).toBe("point");
    expect(getThemeIntensityForLevel("level-3")).toBe("presentation");
  });

  it("uses the strongest theme level when assigning a theme while off", () => {
    const next = assignArtworkAsTheme({ ...state, themeLevel: "off" }, "plaster");

    expect(next.themeArtworkId).toBe("plaster");
    expect(next.themeLevel).toBe("level-3");
  });

  it("closes the detail popup without changing the selected or theme artwork", () => {
    const opened = selectArtworkForDetail(state, "plaster");
    const closed = closeArtworkDetail(opened);

    expect(closed.selectedArtworkId).toBe("plaster");
    expect(closed.themeArtworkId).toBe("desk");
    expect(closed.detailOpen).toBe(false);
  });
});
