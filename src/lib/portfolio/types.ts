// 작품과 성장 기록 JSON 구조를 정의합니다.
import type { ArtworkTheme } from "@/lib/theme/artwork-theme";

export type PortfolioRole = "viewer" | "admin";
export type ArtworkStatus = "draft" | "published";
export type ArtworkImageKind = "final" | "process" | "reference";
export type SchoolStage =
  | "초등학교"
  | "중1"
  | "중2"
  | "중3"
  | "고1 1학기"
  | "고1 2학기"
  | "고2 1학기"
  | "고2 2학기"
  | "고3 1학기"
  | "고3 2학기";
export type ArtworkType = "소묘" | "서양화" | "동양화" | "조소" | "기타";

export interface ArtworkImage {
  id: string;
  kind: ArtworkImageKind;
  pathname?: string;
  url?: string;
  alt?: string;
  width?: number;
  height?: number;
  dominantColor?: string;
  sourceName?: string;
  sourceUrl?: string;
}

export interface ArtworkReflection {
  intent: string;
  process: string;
  feedback: string;
  growth: string;
  interviewPoint: string;
}

export interface Artwork {
  id: string;
  title: string;
  status: ArtworkStatus;
  year: number;
  semester: string;
  schoolStage: SchoolStage;
  artworkType: ArtworkType;
  medium: string;
  size: string;
  tags: string[];
  summary: string;
  reflection: ArtworkReflection;
  images: ArtworkImage[];
  theme: ArtworkTheme;
  relatedArtworkIds: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioIndex {
  schemaVersion: 1;
  owner: {
    name: string;
    school: string;
    focus: string;
  };
  updatedAt: string;
  artworks: Artwork[];
  curationSets: CurationSet[];
}

export type ArtworkInput = Partial<Artwork> & Pick<Artwork, "id" | "title">;

export interface CurationSet {
  id: string;
  title: string;
  description: string;
  artworkIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type CurationSetInput = Partial<CurationSet> & Pick<CurationSet, "title" | "artworkIds">;
