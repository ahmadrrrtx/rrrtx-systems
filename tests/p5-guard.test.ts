import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

function walk(target: string): string[] {
  const stats = statSync(target, { throwIfNoEntry: false });
  if (!stats) return [];
  if (!stats.isDirectory()) return [target];
  return readdirSync(target).flatMap((entry) => walk(path.join(target, entry)));
}

function read(...relative: string[]): string {
  return relative
    .flatMap((rel) => walk(path.join(__dirname, "..", rel)))
    .filter((file) => /\.(tsx?|jsx?)$/.test(file))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
}

describe("P5 WhatsApp number source", () => {
  it("flips the display to +92 313 778 1543 with one source of truth", async () => {
    const config = await import("../src/lib/site-config");
    expect(config.WHATSAPP_DISPLAY).toBe("+92 313 778 1543");
    expect(config.WHATSAPP_NUMBER).toBe("923137781543");
    expect(config.WHATSAPP_TEL).toBe("+923137781543");
    expect(config.CONTACT_EMAIL).toBe("hello@rrrtx-systems.com");
    expect(config.whatsappLink()).toContain("923137781543");
  });

  it("no live surface still prints the local-format number", () => {
    // locations/* and location-data die in P6 (redirects) — excluded here,
    // covered by the P6 brand grep guards.
    const files = ["src/app", "src/components", "src/lib"]
      .flatMap((rel) => walk(path.join(__dirname, "..", rel)))
      .filter((file) => /\.(tsx?|jsx?)$/.test(file))
      .filter((file) => !/location/i.test(file));
    const live = files.map((file) => readFileSync(file, "utf8")).join("\n");
    expect(live).not.toMatch(/0313\s/);
  });
});

describe("P5 insights", () => {
  const index = readFileSync(
    path.join(__dirname, "../src/app/insights/page.tsx"),
    "utf8",
  );
  const post = readFileSync(
    path.join(__dirname, "../src/app/insights/[slug]/page.tsx"),
    "utf8",
  );

  it("indexes at /insights with the locked heading and DB-owned posts", () => {
    expect(index).toContain('path: "/insights"');
    expect(index).toContain("Systems &");
    expect(index).toContain("getPublicPosts");
    expect(index).toContain("pakistan"); // Pakistan tag styling
    expect(index).not.toContain('href="/blog');
  });

  it("renders posts with react-markdown + gfm at unchanged slugs", () => {
    expect(post).toContain("react-markdown");
    expect(post).toContain("remark-gfm");
    expect(post).toContain("getPostBySlug");
    expect(post).toContain('path: `/insights/${slug}`');
    expect(post).toContain("Back to insights");
  });

  it("static post copy carries only the locked prices", () => {
    const posts = readFileSync(
      path.join(__dirname, "../src/lib/post-data.ts"),
      "utf8",
    );
    expect(posts).toContain("$2,500–$8,000");
    expect(posts).toContain("$250");
    expect(posts).toContain("$300/month");
    expect(posts).not.toMatch(/\$100[–-]\$300/);
    expect(posts).not.toMatch(/\$500[–-]\$10,000/);
    expect(posts).not.toMatch(/\$500\/month/);
  });
});

describe("P5 contact", () => {
  const source = read("src/app/contact");

  it("leads with WhatsApp + email and keeps the locked reply line", () => {
    expect(source).toContain("whatsappLink(");
    expect(source).toContain("Reply within 24 hours, Mon–Sat.");
    expect(source).toContain("mailto:${CONTACT_EMAIL}");
    expect(source).toContain('fetch("/api/leads"'); // dashboard lead capture stays
  });

  it("keeps the locked form fields", () => {
    for (const id of [
      "contact-name",
      "contact-email",
      "contact-company",
      "contact-service",
      "contact-budget",
      "contact-message",
      "contact-website",
    ]) {
      expect(source, id).toContain(`id="${id}"`);
    }
  });

  it("ships no framer or legacy theme on the new surface", () => {
    expect(source).not.toContain("framer-motion");
    expect(source).not.toContain("bg-[#020617]");
    expect(source).not.toContain("text-gradient");
  });
});

describe("P5 tools", () => {
  it("audit and roi keep their APIs", () => {
    const audit = read("src/app/audit");
    const roi = read("src/app/roi");
    expect(audit).toContain('fetch("/api/audit"');
    expect(roi).toContain('fetch("/api/calculator"');
    expect(audit).not.toContain("framer-motion");
    expect(roi).not.toContain("framer-motion");
    expect(audit).not.toContain("bg-[#020617]");
    expect(roi).not.toContain("bg-[#020617]");
  });

  it("open-source lists Gemma + XR with licenses and no legal memo", () => {
    const source = read("src/app/open-source");
    expect(source).toContain("Gemma-4-RSS-Intelligence-Monitor");
    expect(source).toContain("github.com/ahmadrrrtx/xr");
    expect(source).toContain("Apache-2.0");
    expect(source).toContain("MIT");
    expect(source).not.toContain("About the website repository");
    expect(source).not.toContain("bg-[#020617]");
  });

  it("legal shell is reskinned and keeps the sanitize + fallback model", () => {
    const legal = readFileSync(
      path.join(__dirname, "../src/components/LegalPage.tsx"),
      "utf8",
    );
    expect(legal).toContain("sanitizeHtml");
    expect(legal).toContain("fallbackContent");
    expect(legal).toContain("SiteHeader");
    expect(legal).not.toContain("bg-[#020617]");
    expect(legal).not.toContain('from "@/components/Navbar"');
  });

  it("keeps WhatsApp reachable without a floating button (P1 single-float)", () => {
    const layout = readFileSync(
      path.join(__dirname, "../src/app/layout.tsx"),
      "utf8",
    );
    expect(layout).not.toContain("WhatsappButton");
    expect(
      existsSync(
        path.join(__dirname, "../src/components/site/whatsapp-button.tsx"),
      ),
    ).toBe(false);
    const footer = readFileSync(
      path.join(__dirname, "../src/components/site/site-footer.tsx"),
      "utf8",
    );
    // Round 16: the four contact links moved into their own component. The
    // intent of this guard is unchanged — WhatsApp must be reachable from the
    // footer through whatsappLink(), never a floating button — so it now reads
    // that component, and still proves the footer renders it.
    expect(footer).toContain("SocialButtons");
    const social = readFileSync(
      path.join(__dirname, "../src/components/site/social-buttons.tsx"),
      "utf8",
    );
    expect(social).toContain("whatsappLink(");
    const contact = readFileSync(
      path.join(__dirname, "../src/app/contact/contact-form.tsx"),
      "utf8",
    );
    expect(contact).toContain("whatsappLink(");
  });
});
