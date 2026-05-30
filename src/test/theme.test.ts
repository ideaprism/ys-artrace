import { describe, expect, it } from "vitest";

import {
  getThemeImageOpacity,
  getThemeIntensityScale,
  sanitizeTheme,
  themeToCssVariables,
} from "@/lib/theme/artwork-theme";

describe("artwork theme", () => {
  it("keeps point mode restrained by default", () => {
    expect(getThemeIntensityScale("subtle")).toBeLessThan(
      getThemeIntensityScale("point"),
    );
    expect(getThemeIntensityScale("point")).toBeLessThan(
      getThemeIntensityScale("immersive"),
    );
    expect(getThemeIntensityScale("presentation")).toBeLessThanOrEqual(1);
  });

  it("sanitizes invalid colors to calm defaults", () => {
    const theme = sanitizeTheme({
      source: "manual",
      accent: "not-a-color",
      wash: "#f7f2ec",
      ink: "#1f2933",
      intensity: "point",
    });

    expect(theme.accent).toBe("#7a5c3f");
    expect(theme.wash).toBe("#f7f2ec");
  });

  it("converts artwork theme into CSS variables", () => {
    const variables = themeToCssVariables({
      source: "auto",
      accent: "#315f72",
      wash: "#edf4f2",
      ink: "#172126",
      intensity: "presentation",
    });

    expect(variables["--art-accent"]).toBe("#315f72");
    expect(variables["--art-theme-strength"]).toBe("1");
    expect(variables["--art-header-tint"]).toBe("#edf4f2");
    expect(variables["--art-header-ink"]).toBe("#172126");
  });

  it("uses stronger selected artwork image presence as theme intensity increases", () => {
    expect(getThemeImageOpacity("subtle")).toBeLessThan(getThemeImageOpacity("point"));
    expect(getThemeImageOpacity("point")).toBeLessThan(getThemeImageOpacity("immersive"));
    expect(getThemeImageOpacity("presentation")).toBeGreaterThan(getThemeImageOpacity("immersive"));
  });
});
