import { NextResponse } from "next/server";

import { hasRoleSession } from "@/lib/auth/cookies";
import { readPortfolioIndex, writePortfolioIndex } from "@/lib/portfolio/persistence";
import { normalizeArtworkInput, upsertArtwork } from "@/lib/portfolio/store";
import type { ArtworkInput } from "@/lib/portfolio/types";

export async function POST(request: Request) {
  if (!(await hasRoleSession("admin"))) {
    return NextResponse.json({ message: "관리자 권한이 필요합니다." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as ArtworkInput | null;
  if (!body?.id || !body?.title) {
    return NextResponse.json({ message: "작품 ID와 제목은 필수입니다." }, { status: 400 });
  }

  const current = await readPortfolioIndex();
  const artwork = normalizeArtworkInput(body);
  const next = upsertArtwork(current, artwork);

  await writePortfolioIndex(next);

  return NextResponse.json({
    ok: true,
    artwork,
    portfolio: next,
  });
}
