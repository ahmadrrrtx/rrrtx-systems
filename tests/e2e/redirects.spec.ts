import { test, expect } from "@playwright/test";

/**
 * Legacy URL redirect map (plan §b): every retired URL issues a 301 to its
 * new home. Hash destinations (/stack → /about#engineering, /process →
 * /systems#process, /faq → /systems#faq) must survive in the Location
 * header so the browser lands on the right section.
 */
const redirects: Array<{ from: string; to: string }> = [
  { from: "/services", to: "/systems" },
  { from: "/services/ecommerce", to: "/systems" },
  { from: "/services/ai-automation", to: "/systems" },
  { from: "/services/automation-workflow-engineering", to: "/systems" },
  { from: "/services/lead-generation", to: "/systems" },
  { from: "/services/graphic-design", to: "/systems" },
  { from: "/services/rebuilds", to: "/systems" },
  { from: "/services/chatbots", to: "/systems" },
  { from: "/services/seo", to: "/systems" },
  { from: "/blog", to: "/insights" },
  { from: "/blog/templates-vs-systems", to: "/insights/templates-vs-systems" },
  { from: "/stack", to: "/about#engineering" },
  { from: "/process", to: "/systems#process" },
  { from: "/faq", to: "/systems#faq" },
  { from: "/resources", to: "/audit" },
  { from: "/resources/automation-readiness-check", to: "/audit" },
  { from: "/resources/ai-opportunity-mapper", to: "/audit" },
  { from: "/locations", to: "/" },
  { from: "/locations/chiniot", to: "/" },
  { from: "/locations/faisalabad", to: "/" },
  { from: "/locations/sialkot", to: "/" },
  { from: "/partners", to: "/" },
  { from: "/partners/apply", to: "/" },
  { from: "/partner/login", to: "/" },
  { from: "/partner/dashboard", to: "/" },
  { from: "/search", to: "/" },
  { from: "/verify", to: "/" },
  { from: "/verify/ABC123", to: "/" },
];

test.describe("legacy redirects", () => {
  for (const { from, to } of redirects) {
    test(`${from} → 301 ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status(), from).toBe(301);
      const location = response.headers()["location"];
      expect(location, from).toBeTruthy();
      // Location may be absolute (http://host/…) or root-relative.
      const path = location!.replace(/^https?:\/\/[^/]+/, "");
      expect(path, `${from} → ${location}`).toBe(to);
    });
  }
});
