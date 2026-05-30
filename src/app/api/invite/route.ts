import { NextResponse } from "next/server";

import { getConfiguredCode, isCodeMatch } from "@/lib/auth/session";
import { setRoleSession } from "@/lib/auth/cookies";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { code?: string } | null;

  if (!isCodeMatch(body?.code, getConfiguredCode("INVITE_CODE"))) {
    return NextResponse.json({ ok: false, message: "초대 코드가 맞지 않습니다." }, { status: 401 });
  }

  await setRoleSession("viewer");
  return NextResponse.json({ ok: true });
}
