// 초대 코드와 관리자 코드를 검증하고 서명된 세션 토큰을 다룹니다.
import { createHmac, timingSafeEqual } from "node:crypto";

export type SessionRole = "viewer" | "admin";

interface SessionPayload {
  role: SessionRole;
  exp: number;
  iat: number;
}

function base64UrlEncode(value: string | Buffer): string {
  return Buffer.from(value)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function base64UrlDecode(value: string): Buffer {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  return Buffer.from(normalized, "base64");
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function isCodeMatch(inputCode: string | null | undefined, configuredCode: string): boolean {
  const input = (inputCode ?? "").trim();
  const configuredCodes = configuredCode
    .split(/[,\n]/)
    .map((code) => code.trim())
    .filter(Boolean);

  if (!input || configuredCodes.length === 0) {
    return false;
  }

  return configuredCodes.some((configured) => {
    const inputDigest = createHmac("sha256", configured).update(input).digest();
    const configuredDigest = createHmac("sha256", configured).update(configured).digest();

    return timingSafeEqual(inputDigest, configuredDigest);
  });
}

export function createSessionToken(
  role: SessionRole,
  secret: string,
  ttlSeconds: number,
  issuedAt = Math.floor(Date.now() / 1000),
): string {
  const payload: SessionPayload = {
    role,
    iat: issuedAt,
    exp: issuedAt + ttlSeconds,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  return `${encodedPayload}.${sign(encodedPayload, secret)}`;
}

export function verifySessionToken(
  token: string | null | undefined,
  expectedRole: SessionRole,
  secret: string,
  now = Math.floor(Date.now() / 1000),
): boolean {
  if (!token || !secret) {
    return false;
  }

  const [encodedPayload, signature, extra] = token.split(".");
  if (!encodedPayload || !signature || extra) {
    return false;
  }

  const expectedSignature = sign(encodedPayload, secret);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return false;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload).toString("utf8")) as SessionPayload;
    return payload.role === expectedRole && payload.exp >= now;
  } catch {
    return false;
  }
}

export function getConfiguredCode(name: "INVITE_CODE" | "ADMIN_CODE"): string {
  const configured = process.env[name];
  if (configured) {
    return configured;
  }

  if (process.env.NODE_ENV !== "production") {
    return name === "INVITE_CODE" ? "demo-invite" : "demo-admin";
  }

  return "";
}

export function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) {
    return process.env.SESSION_SECRET;
  }

  if (process.env.NODE_ENV !== "production") {
    return "ys-artrace-local-development-secret";
  }

  return "";
}
