// Next.js Route Handler와 Server Component에서 세션 쿠키를 확인합니다.
import { cookies } from "next/headers";

import {
  createSessionToken,
  getSessionSecret,
  type SessionRole,
  verifySessionToken,
} from "@/lib/auth/session";

export const INVITE_COOKIE = "ys_artrace_invite";
export const ADMIN_COOKIE = "ys_artrace_admin";

const ROLE_COOKIE: Record<SessionRole, string> = {
  viewer: INVITE_COOKIE,
  admin: ADMIN_COOKIE,
};

const ROLE_TTL: Record<SessionRole, number> = {
  viewer: 60 * 60 * 24 * 7,
  admin: 60 * 60 * 8,
};

export async function setRoleSession(role: SessionRole): Promise<void> {
  const secret = getSessionSecret();
  const cookieStore = await cookies();
  const token = createSessionToken(role, secret, ROLE_TTL[role]);

  cookieStore.set(ROLE_COOKIE[role], token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ROLE_TTL[role],
  });
}

export async function hasRoleSession(role: SessionRole): Promise<boolean> {
  const secret = getSessionSecret();
  if (!secret) {
    return false;
  }

  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(ROLE_COOKIE[role])?.value, role, secret);
}

export async function hasViewerAccess(): Promise<boolean> {
  return (await hasRoleSession("viewer")) || (await hasRoleSession("admin"));
}

export async function getAccessRole(): Promise<SessionRole | null> {
  if (await hasRoleSession("admin")) {
    return "admin";
  }

  if (await hasRoleSession("viewer")) {
    return "viewer";
  }

  return null;
}
