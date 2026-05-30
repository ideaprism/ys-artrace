import { NextResponse } from "next/server";

import { setRoleSession } from "@/lib/auth/cookies";
import { getConfiguredCode, isCodeMatch } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { code?: string } | null;

  if (!isCodeMatch(body?.code, getConfiguredCode("ADMIN_CODE"))) {
    return NextResponse.json({ ok: false, message: "관리자 코드가 맞지 않습니다." }, { status: 401 });
  }

  await setRoleSession("admin");
  return NextResponse.json({ ok: true });
}
