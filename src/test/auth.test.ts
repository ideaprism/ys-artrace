import { describe, expect, it } from "vitest";

import {
  createSessionToken,
  isCodeMatch,
  verifySessionToken,
} from "@/lib/auth/session";

describe("session auth", () => {
  it("accepts the configured invite code and rejects lookalikes", () => {
    expect(isCodeMatch("studio-2026", "studio-2026")).toBe(true);
    expect(isCodeMatch(" studio-2026 ", "studio-2026")).toBe(true);
    expect(isCodeMatch("studio-2025", "studio-2026")).toBe(false);
  });

  it("accepts any configured invite code from a comma separated list", () => {
    expect(isCodeMatch("0709", "studio-2026,0709")).toBe(true);
    expect(isCodeMatch("studio-2026", "studio-2026,0709")).toBe(true);
    expect(isCodeMatch("0710", "studio-2026,0709")).toBe(false);
  });

  it("creates signed role sessions and rejects tampered tokens", () => {
    const token = createSessionToken("viewer", "test-secret", 60, 1_800_000_000);

    expect(verifySessionToken(token, "viewer", "test-secret", 1_800_000_010)).toBe(
      true,
    );
    expect(verifySessionToken(token, "admin", "test-secret", 1_800_000_010)).toBe(
      false,
    );
    expect(
      verifySessionToken(`${token.slice(0, -1)}x`, "viewer", "test-secret", 1_800_000_010),
    ).toBe(false);
  });

  it("rejects expired signed sessions", () => {
    const token = createSessionToken("admin", "test-secret", 10, 1_800_000_000);

    expect(verifySessionToken(token, "admin", "test-secret", 1_800_000_011)).toBe(
      false,
    );
  });
});
