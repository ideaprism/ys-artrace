// 업로드 경로와 보호된 미디어 URL을 일관되게 만듭니다.
const SAFE_PATH_SEGMENT = /^[a-z0-9][a-z0-9-]*$/;

export function isSafeArtworkId(value: string): boolean {
  return SAFE_PATH_SEGMENT.test(value);
}

export function buildArtworkImagePath(artworkId: string, imageId: string, extension = "webp"): string {
  if (!isSafeArtworkId(artworkId) || !isSafeArtworkId(imageId)) {
    throw new Error("Artwork and image ids must be lowercase slug segments.");
  }

  const safeExtension = extension.replace(/^\./, "").toLowerCase();
  return `artworks/${artworkId}/${imageId}.${safeExtension}`;
}

export function mediaUrl(pathname: string): string {
  return `/api/media/${pathname}`;
}
