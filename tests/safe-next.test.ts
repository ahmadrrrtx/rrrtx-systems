import { describe, expect, it } from "vitest";
import { safeNextPath } from "../src/lib/safe-next";

describe("safeNextPath (login return-path guard)", () => {
  const FALLBACK = "/dashboard/login";
  const go = (value: string | null) => safeNextPath(value, FALLBACK, ["/dashboard"]);

  it("keeps a legitimate in-app return path", () => {
    expect(go("/dashboard/leads/1")).toBe("/dashboard/leads/1");
    expect(go("/dashboard/leads?tab=won")).toBe("/dashboard/leads?tab=won");
    expect(go("/dashboard")).toBe("/dashboard");
  });

  it("rejects absolute and protocol-relative URLs", () => {
    for (const bad of [
      "https://evil.example/phish",
      "http://evil.example",
      "//evil.example",
      "///evil.example",
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
    ]) {
      expect(go(bad)).toBe(FALLBACK);
    }
  });

  it("rejects backslash and control-character variants used to smuggle a host", () => {
    for (const bad of [
      "/\\evil.example",
      "/dashboard\\@evil.example",
      "/dashboard\nhttps://evil.example",
      "/\tevil.example",
      "/dashboard\u0000",
    ]) {
      expect(go(bad)).toBe(FALLBACK);
    }
  });

  it("rejects paths outside the allowed prefix", () => {
    expect(go("/partners/apply")).toBe(FALLBACK);
    expect(go("/partnerish")).toBe(FALLBACK);
    expect(go("/")).toBe(FALLBACK);
    expect(go("/systems")).toBe(FALLBACK);
  });

  it("falls back when the parameter is absent or empty", () => {
    expect(go(null)).toBe(FALLBACK);
    expect(go("")).toBe(FALLBACK);
    expect(go("   ")).toBe(FALLBACK);
  });

  it("supports a different prefix for other surfaces", () => {
    expect(safeNextPath("/dashboard/leads", "/dashboard", ["/dashboard"])).toBe("/dashboard/leads");
    expect(safeNextPath("/audit/tool", "/dashboard", ["/dashboard"])).toBe("/dashboard");
  });
});
