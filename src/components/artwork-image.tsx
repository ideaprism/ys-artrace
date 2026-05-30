/* eslint-disable @next/next/no-img-element */
import { ImageIcon } from "lucide-react";

import { mediaUrl } from "@/lib/portfolio/media";
import type { Artwork, ArtworkImage } from "@/lib/portfolio/types";
import { cn } from "@/lib/utils";

export function ArtworkImageView({
  artwork,
  image,
  className,
}: {
  artwork: Artwork;
  image?: ArtworkImage;
  className?: string;
}) {
  const src = image?.url ?? (image?.pathname ? mediaUrl(image.pathname) : "");

  if (src) {
    return (
      <img
        src={src}
        alt={image?.alt || artwork.title}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "artwork-placeholder flex h-full min-h-[220px] w-full items-end justify-between p-5 text-white",
        className,
      )}
      aria-label={`${artwork.title} 이미지 자리`}
    >
      <div>
        <p className="font-serif text-2xl font-semibold">{artwork.title}</p>
        <p className="mt-1 text-sm text-white/78">{artwork.medium || "작품 이미지 등록 전"}</p>
      </div>
      <ImageIcon aria-hidden="true" className="h-7 w-7 opacity-80" />
    </div>
  );
}
