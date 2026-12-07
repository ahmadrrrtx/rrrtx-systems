import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { getWorkIndex, getWorkSlugs, WORK_LABELS } from "../src/lib/work";

const LOCKED_SLUGS = [
  "janjua-sports-ecommerce",
  "lovebites-restaurant-website",
  "gemma-rss-intelligence-agent",
  "make-automation-agent",
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

describe("Work pages (P3)", () => {
  it("keeps the four locked case slugs and labels", () => {
    expect(getWorkSlugs().sort()).toEqual([...LOCKED_SLUGS].sort());
    expect(Object.keys(WORK_LABELS).sort()).toEqual([...LOCKED_SLUGS].sort());
    expect(WORK_LABELS["janjua-sports-ecommerce"]).toBe("Client work");
    expect(WORK_LABELS["lovebites-restaurant-website"]).toBe("Concept demo");
    expect(WORK_LABELS["gemma-rss-intelligence-agent"]).toBe("Open source");
    expect(WORK_LABELS["make-automation-agent"]).toBe("Client work"); // owner correction
  });

  it("renders only typed catalog copy — titles and facts come from project-data", () => {
    const items = getWorkIndex();
    expect(items).toHaveLength(4);
    for (const item of items) {
      expect(item.title.length).toBeGreaterThan(10);
      expect(item.label).toBe(WORK_LABELS[item.slug]);
      expect(item.image).toMatch(/^\/assets\//);
      expect(item.href).toBe(`/work/${item.slug}`);
      // body copy present (challenge/system/result live on the case page)
      expect(item.excerpt.length).toBeGreaterThan(40);
    }
  });

  it("never reads the projects DB from /work surfaces", () => {
    const files = [
      ...walk(path.join(__dirname, "../src/app/work")),
      path.join(__dirname, "../src/lib/work.ts"),
      path.join(__dirname, "../src/components/work/work-index-list.tsx"),
      path.join(__dirname, "../src/components/home/work-items.ts"),
    ];
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source, file).not.toMatch(/from ["']@\/lib\/queries["']/);
      expect(source, file).not.toMatch(/getPublicProject/);
      expect(source, file).not.toMatch(/drizzle/);
      expect(source, file).not.toMatch(/force-dynamic/);
    }
  });

  it("statically generates every case page (no runtime DB)", () => {
    const page = readFileSync(
      path.join(__dirname, "../src/app/work/[slug]/page.tsx"),
      "utf8",
    );
    expect(page).toMatch(/export function generateStaticParams/);
    expect(page).toMatch(/export const dynamicParams = false/);
  });
});
