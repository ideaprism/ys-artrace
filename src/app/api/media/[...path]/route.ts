import { get } from "@vercel/blob";
import { NextResponse } from "next/server";

import { hasViewerAccess } from "@/lib/auth/cookies";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (!(await hasViewerAccess())) {
    return NextResponse.json({ message: "초대 코드가 필요합니다." }, { status: 401 });
  }

  const { path } = await params;
  const pathname = path.join("/");

  if (!pathname.startsWith("artworks/")) {
    return NextResponse.json({ message: "허용되지 않은 미디어 경로입니다." }, { status: 400 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ message: "Blob 저장소가 아직 연결되지 않았습니다." }, { status: 404 });
  }

  const ifNoneMatch = request.headers.get("if-none-match") ?? undefined;
  const result = await get(pathname, {
    access: "private",
    ifNoneMatch,
  });

  if (!result) {
    return NextResponse.json({ message: "미디어를 찾을 수 없습니다." }, { status: 404 });
  }

  if (result.statusCode === 304) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: result.blob.etag,
        "Cache-Control": "private, max-age=300",
      },
    });
  }

  return new Response(result.stream, {
    status: 200,
    headers: {
      "Content-Type": result.blob.contentType,
      "Cache-Control": "private, max-age=300",
      ETag: result.blob.etag,
    },
  });
}
