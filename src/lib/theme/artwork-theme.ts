// 작품별 포인트 테마를 안전한 CSS 변수로 변환합니다.
export type ThemeIntensity = "subtle" | "point" | "immersive" | "presentation";

export interface ArtworkTheme {
  source: "auto" | "manual";
  accent: string;
  wash: string;
  ink: string;
  intensity: ThemeIntensity;
}

const FALLBACK_THEME: ArtworkTheme = {
  source: "manual",
  accent: "#7a5c3f",
  wash: "#f7f2ec",
  ink: "#1f2933",
  intensity: "point",
};

const INTENSITY_SCALE: Record<ThemeIntensity, number> = {
  subtle: 0.18,
  point: 0.42,
  immersive: 0.74,
  presentation: 1,
};

const IMAGE_OPACITY: Record<ThemeIntensity, number> = {
  subtle: 0.1,
  point: 0.24,
  immersive: 0.44,
  presentation: 0.62,
};

function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

function isIntensity(value: unknown): value is ThemeIntensity {
  return (
    value === "subtle" ||
    value === "point" ||
    value === "immersive" ||
    value === "presentation"
  );
}

export function getThemeIntensityScale(intensity: ThemeIntensity): number {
  return INTENSITY_SCALE[intensity];
}

export function getThemeImageOpacity(intensity: ThemeIntensity): number {
  return IMAGE_OPACITY[intensity];
}

export function sanitizeTheme(theme?: Partial<ArtworkTheme> | null): ArtworkTheme {
  return {
    source: theme?.source === "auto" ? "auto" : "manual",
    accent: isHexColor(theme?.accent) ? theme.accent : FALLBACK_THEME.accent,
    wash: isHexColor(theme?.wash) ? theme.wash : FALLBACK_THEME.wash,
    ink: isHexColor(theme?.ink) ? theme.ink : FALLBACK_THEME.ink,
    intensity: isIntensity(theme?.intensity) ? theme.intensity : FALLBACK_THEME.intensity,
  };
}

export function themeToCssVariables(theme: ArtworkTheme): Record<string, string> {
  const safeTheme = sanitizeTheme(theme);

  return {
    "--art-accent": safeTheme.accent,
    "--art-wash": safeTheme.wash,
    "--art-ink": safeTheme.ink,
    "--art-header-tint": safeTheme.wash,
    "--art-header-ink": safeTheme.ink,
    "--art-image-opacity": `${getThemeImageOpacity(safeTheme.intensity)}`,
    "--art-theme-strength": `${getThemeIntensityScale(safeTheme.intensity)}`,
  };
}
