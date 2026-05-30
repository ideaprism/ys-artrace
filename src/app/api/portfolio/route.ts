import { NextResponse } from "next/server";

import { getAccessRole } from "@/lib/auth/cookies";
import { filterPortfolioForRole } from "@/lib/portfolio/store";
import { readPortfolioIndex } from "@/lib/portfolio/persistence";

export async function GET() {
  const role = await getAccessRole();

  if (!role) {
    return NextResponse.json({ message: "초대 코드가 필요합니다." }, { status: 401 });
  }

  const index = await readPortfolioIndex();
  return NextResponse.json(filterPortfolioForRole(index, role), {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
