// 선택 작품을 테마로 쓸 때 헤더에 노출할 크레딧 문구를 만듭니다.
import type { Artwork } from "@/lib/portfolio/types";

export interface ArtworkCredit {
  artist: string;
  title: string;
  date: string;
}

function monthFromArtwork(artwork: Artwork): number {
  const date = new Date(artwork.createdAt || artwork.updatedAt);

  if (Number.isNaN(date.getTime())) {
    return 1;
  }

  return date.getMonth() + 1;
}

export function getArtworkCredit(artist: string, artwork: Artwork): ArtworkCredit {
  const safeArtist = artist.trim() || "정연주";

  return {
    artist: safeArtist,
    title: artwork.title,
    date: `${artwork.year}. ${monthFromArtwork(artwork)}.`,
  };
}
