import { handleUpload } from "@vercel/blob/client";
import { NextResponse } from "next/server";

import { hasRoleSession } from "@/lib/auth/cookies";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 15 * 1024 * 1024;

export async function POST(request: Request) {
  if (!(await hasRoleSession("admin"))) {
    return NextResponse.json({ message: "관리자 권한이 필요합니다." }, { status: 401 });
  }

  const body = await request.json();
  const response = await handleUpload({
    request,
    body,
    onBeforeGenerateToken: async (pathname) => {
      if (!pathname.startsWith("artworks/")) {
        throw new Error("작품 이미지 경로만 업로드할 수 있습니다.");
      }

      return {
        allowedContentTypes: ALLOWED_TYPES,
        maximumSizeInBytes: MAX_IMAGE_SIZE,
        addRandomSuffix: false,
        allowOverwrite: true,
      };
    },
    onUploadCompleted: async () => {},
  });

  return NextResponse.json(response);
}
