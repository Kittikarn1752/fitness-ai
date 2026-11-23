import { describe, expect, it } from "vitest";
import { isProtectedPath } from "./config";

describe("isProtectedPath", () => {
  it("protects every private app route and its children", () => {
    for (const p of ["/home", "/plan", "/library", "/library/goblet-squat", "/challenges/leaderboard", "/coach", "/nutrition", "/settings", "/session", "/onboarding"]) {
      expect(isProtectedPath(p)).toBe(true);
    }
  });
  it("keeps public routes open", () => {
    for (const p of ["/", "/auth/callback", "/auth/signout", "/homepage-like", "/art/flow/1760/frame-00.svg"]) {
      expect(isProtectedPath(p)).toBe(false);
    }
  });
});
