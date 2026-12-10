import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

// Keep the TypeScript parser in a small CommonJS test helper: loading its
// huge declaration graph into the application typecheck wastes build memory.
const { motionProblems } = createRequire(import.meta.url)("./helpers/motion-trigger-guard.cjs") as {
  motionProblems: (source: string) => string[];
};

describe("chapter ScrollTrigger ownership", () => {
  it("allows a timeline-level trigger and standalone triggered tweens", () => {
    expect(motionProblems(`
      const tl = gsap.timeline({ scrollTrigger: { trigger: section } });
      tl.to(item, { x: 10 }).to(other, { opacity: 0 });
      gsap.to(track, { x: 3, scrollTrigger: { pin: true } });
    `)).toEqual([]);
  });

  it("rejects nested child triggers, chained children, added tweens and duplicate pins", () => {
    expect(motionProblems(`const tl = gsap.timeline(); tl.to(el, { scrollTrigger: {} });`)).toContain("nested ScrollTrigger in timeline.to");
    expect(motionProblems(`gsap.timeline().to(el, {x: 1}).from(el, { scrollTrigger: {} });`)).toContain("nested ScrollTrigger in timeline.from");
    expect(motionProblems(`const tl = gsap.timeline(); tl.add(gsap.to(el, { scrollTrigger: {} }));`)).toContain("nested ScrollTrigger in timeline.add");
    expect(motionProblems(`const a = {pin: true}; const b = {pin: true};`)).toContain("2 pins in one source file");
  });

  it("keeps every home/motion source free of nested triggers and duplicate pins", () => {
    const errors: string[] = [];
    for (const dir of ["src/components/home", "src/components/motion"]) {
      for (const file of readdirSync(join(root, dir)).filter((name) => /\.tsx?$/.test(name))) {
        for (const problem of motionProblems(read(`${dir}/${file}`))) errors.push(`${dir}/${file}: ${problem}`);
      }
    }
    expect(errors).toEqual([]);
  });
});

describe("capabilities evidence contract", () => {
  const stage = read("src/components/home/capabilities-stage.tsx");
  const interaction = read("src/components/home/capabilities-experience.tsx");
  const enhancement = read("src/components/home/capabilities-enhancement.ts");
  const css = read("src/components/home/capabilities.css");

  it("preserves the five exact sets of evidence and their proof destinations", () => {
    for (const item of [
      "Storefronts", "7 category storefronts", "COD-first checkout", "15K+ orders (brand-reported)", "/work/janjua-sports-ecommerce",
      "Websites", "3 branch pages", "56-item menu per city", "0 checkout buttons", "/work/lovebites-restaurant-website",
      "AI agents", "25+ feeds / 6h", "$0 API cost", "$7/mo infra", "/work/gemma-rss-intelligence-agent",
      "Automations", "3-module scenario", "scheduled polling", "blueprint published", "/work/make-automation-agent",
      "Dashboards", "daily owner digest", "revenue captured", "human handoff log", "https://desk.rrrtx-systems.com",
    ]) expect(stage).toContain(item);
  });

  it("ships mocks on the server and makes pinning an optional enhancement", () => {
    expect(stage).not.toContain('"use client"');
    expect(stage).toContain("<CapabilitiesExperience>");
    expect(interaction).toContain('dataset.capabilitiesPinned = "true"');
    expect(interaction).toContain('id: "capabilities-stage"');
    expect(interaction).toContain("window.innerHeight * 3");
    expect(interaction).toContain("card.inert = inactive");
    // Owner-approved replacement of the old literal full-height roll guard:
    // verify the new bounded transition, temporal overlap and single driver.
    expect(enhancement).toContain("const OVERLAP = 0.4");
    expect(enhancement).toContain("start + duration * (1 - OVERLAP)");
    expect(enhancement).toContain("y: -24, opacity: 0, scale: 0.98");
    expect(enhancement).toContain("y: 24, opacity: 0, scale: 0.98");
    expect(enhancement).toContain("timeline.time(scaled, false)");
    expect(enhancement).not.toContain("scrollTrigger:");
    expect(interaction).toContain('handoff.dataset.capabilitiesHandoff = "ready"');
    expect(css).toContain("overflow: clip");
    expect(css).not.toContain("scroll-snap-type: x mandatory");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("adds accessible illustrative chrome and a native phone carousel", () => {
    for (const label of ["janjua.pk", "lovebites.pk", "gemma@vps", "make.scenario", "desk.digest"]) expect(stage).toContain(label);
    expect(stage).toContain('className="cap-window-chrome" aria-hidden="true"');
    expect(stage).toContain('className="cap-card-numeral" aria-hidden="true"');
    expect(css).toContain("scroll-snap-type: x proximity");
    expect(css).toContain("scroll-snap-align: start");
    expect(read("src/components/motion/use-media.ts")).toContain('useMediaQuery("(min-width: 768px) and (min-height: 420px)")');
    expect(interaction).toContain("onScrollCapture={onScroll}");
    expect(interaction).toContain("window.requestAnimationFrame");
    expect(interaction).toContain("window.cancelAnimationFrame");
  });
});
