// 앱 테마로 고정할 작품과 상세로 열 작품의 상태 변화를 분리합니다.
import type { ThemeIntensity } from "@/lib/theme/artwork-theme";

export type ThemeLevel = "off" | "level-1" | "level-2" | "level-3";

export interface ThemeSelectionState {
  selectedArtworkId: string;
  themeArtworkId: string;
  themeLevel: ThemeLevel;
  detailOpen: boolean;
}

const THEME_LEVEL_INTENSITY: Record<Exclude<ThemeLevel, "off">, ThemeIntensity> = {
  "level-1": "subtle",
  "level-2": "point",
  "level-3": "presentation",
};

export function selectArtworkForDetail(
  state: ThemeSelectionState,
  artworkId: string,
): ThemeSelectionState {
  return {
    ...state,
    selectedArtworkId: artworkId,
    detailOpen: true,
  };
}

export function assignArtworkAsTheme(
  state: ThemeSelectionState,
  artworkId: string,
): ThemeSelectionState {
  return {
    ...state,
    themeArtworkId: artworkId,
    themeLevel: "level-3",
  };
}

export function getActiveThemeArtworkId(state: ThemeSelectionState) {
  return state.themeLevel === "off" ? undefined : state.themeArtworkId;
}

export function getThemeIntensityForLevel(themeLevel: ThemeLevel) {
  return themeLevel === "off" ? undefined : THEME_LEVEL_INTENSITY[themeLevel];
}

export function closeArtworkDetail(state: ThemeSelectionState): ThemeSelectionState {
  return {
    ...state,
    detailOpen: false,
  };
}
