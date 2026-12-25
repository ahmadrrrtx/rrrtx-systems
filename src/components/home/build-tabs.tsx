"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import "./build-tabs.css";

export type ShowcaseShot = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type BuildTab = {
  /** "01" — the index shown in the selector, the field note and the counter. */
  n: string;
  /** Discipline label, e.g. "Storefronts & Websites". */
  name: string;
  /** The one-line index description beside the discipline. */
  line: string;
  /** Two-line headline inside the showcase. */
  title: string;
  /** One line of subcopy. */
  note: string;
  /** Discipline / mode line, e.g. "COMMERCE & WEB / COD-FIRST". */
  eyebrow: string;
  chips: string[];
  href: string;
  action: string;
  /** The real project showcased for this discipline. */
  project: {
    name: string;
    blurb: string;
    /** Three facts, taken from the real case study — never invented. */
    facts: string[];
    /** The real deployed interface (or repository). */
    url: string;
    /** The address shown on the browser chrome. */
    urlLabel: string;
    /** The assistant discipline opens the live widget on this page. */
    tryIt?: boolean;
    caseHref: string;
    caseLabel: string;
    desktop: ShowcaseShot;
    mobile: ShowcaseShot;
  };
  /** A second real system in the same discipline, when one exists. */
  also?: {
    name: string;
    caption: string;
    href: string;
    thumb: ShowcaseShot;
  };
};

const PASS_MS = 6500;
/** How long the chapter must be settled before the pass starts. */
const SETTLE_MS = 900;

/**
 * "What we build" — the Engineering Index: a vertical four-discipline
 * selector on the left and a large real-project showcase on the right.
 *
 * Scroll contract: this chapter owns exactly one automatic behaviour — the
 * discipline clock. Nothing here listens to scroll, animates on scroll, or
 * intercepts it. The section sits in ordinary flow and the page keeps its
 * normal scroll speed throughout.
 *
 * The four showcases are server-rendered in full, so the section is
 * readable, linkable and printable before any JavaScript runs. CSS-only,
 * the first discipline is presented and the rest are hidden but present
 * (`.ei-pane` display rules key off `data-active`), which means no-JS shows
 * one honest showcase rather than four stacked ones.
 *
 * Enhancement (this file, after hydration):
 * - The selector becomes a real vertical tablist: arrow keys move,
 *   Home/End jump, focus follows selection (automatic activation), and
 *   each showcase is labelled by its own tab.
 * - The discipline clock advances every PASS_MS. The auto-advance stops for
 *   good on any interaction and offers a visible pause control while it
 *   runs (WCAG 2.2.2). It also never runs under `prefers-reduced-motion`.
 * - Switching disciplines dispatches `ei:switch`, so the emerald light
 *   behind the showcase answers the selection without ever restarting.
 */
export function BuildTabs({ tabs }: { tabs: BuildTab[] }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);
  const [ready, setReady] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const takenOver = useRef(false);
  const activeRef = useRef(0);
  const progressRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = window.requestAnimationFrame(() => setReady(!reduced));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  /** Clear the clock without touching intent — used for teardown. */
  const clearClock = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /** Stop for good: the reader has taken over, so it never restarts. */
  const stopAuto = useCallback(() => {
    takenOver.current = true;
    clearClock();
    setAuto(false);
    if (progressRef.current) progressRef.current.style.animationPlayState = "paused";
  }, [clearClock]);

  const select = useCallback((next: number, focus = false) => {
    const bounded = Math.min(tabs.length - 1, Math.max(0, next));
    const changed = activeRef.current !== bounded;
    activeRef.current = bounded;
    setActive(bounded);
    if (changed) {
      // the light answers the selection — it never restarts, only pulses
      window.dispatchEvent(new CustomEvent("ei:switch"));
    }
    if (focus) {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("[role='tab']");
      buttons?.[bounded]?.focus();
    }
  }, [tabs.length]);

  /**
   * Auto-advance clock. One interval, one owner: it is cleared by `stopAuto`
   * (so a click cannot leave a ticking timer behind — that bug shipped once),
   * and restarted by the resume control.
   */
  const startClock = useCallback(() => {
    clearClock();
    setAuto(true);
    if (progressRef.current) progressRef.current.style.animationPlayState = "running";
    timerRef.current = window.setInterval(() => {
      const next = activeRef.current + 1;
      if (next > tabs.length - 1) {
        stopAuto();
        return;
      }
      select(next);
      if (next === tabs.length - 1) stopAuto();
    }, PASS_MS);
  }, [clearClock, select, stopAuto, tabs.length]);

  /**
   * The clock runs only while the chapter is actually on screen and settled:
   * arrive, and the disciplines walk; scroll away, and they hold where they
   * are without spending the reader's takeover flag.
   */
  useEffect(() => {
    if (!ready) return;
    const root = panelRef.current;
    if (!root) return;

    let settle = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.55;
        if (visible && !takenOver.current) {
          window.clearTimeout(settle);
          settle = window.setTimeout(() => startClock(), SETTLE_MS);
        } else {
          window.clearTimeout(settle);
          if (!takenOver.current) {
            clearClock();
            setAuto(false);
          }
        }
      },
      { threshold: [0, 0.55] },
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      window.clearTimeout(settle);
      clearClock();
    };
  }, [ready, startClock, clearClock]);

  /** The play control re-arms the pass from the current discipline. */
  const resume = () => {
    takenOver.current = false;
    if (progressRef.current) {
      // Restart the fill so it is honest about a fresh six-second dwell.
      progressRef.current.style.animation = "none";
      void progressRef.current.offsetWidth;
      progressRef.current.style.animation = "";
    }
    startClock();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowUp: active - 1,
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    stopAuto();
    select(keys[event.key], true);
  };

  const onTabClick = (index: number) => {
    stopAuto();
    select(index);
  };

  /** The live assistant is a real product on this page — open it. */
  const openAssistant = () => {
    stopAuto();
    const candidates = Array.from(
      document.querySelectorAll<HTMLElement>("button, [role='button']"),
    );
    const trigger = candidates.find((el) =>
      /ask\s*·?\s*rrrtx|ask rrrtx/i.test(el.textContent || ""),
    );
    trigger?.click();
  };

  const scrollOn = () => {
    stopAuto();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("doors")
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      {/* ── the vertical index ─────────────────────────────────────────── */}
      <div
        ref={listRef}
        className="ei-index"
        role="tablist"
        aria-orientation="vertical"
        aria-label="What we build"
        onKeyDown={onKeyDown}
        data-build-ready={ready ? "true" : "false"}
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.n}
            type="button"
            role="tab"
            id={`build-tab-${tab.n}`}
            aria-selected={index === active}
            aria-controls={`build-panel-${tab.n}`}
            tabIndex={index === active ? 0 : -1}
            className="ei-item"
            data-active={index === active ? "true" : "false"}
            onClick={() => onTabClick(index)}
          >
            <span className="ei-item-rail" aria-hidden="true">
              <i />
            </span>
            <span className="ei-item-n" aria-hidden="true">{tab.n}</span>
            <span className="ei-item-body">
              <span className="ei-item-name">{tab.name}</span>
              <span className="ei-item-line">{tab.line}</span>
            </span>
          </button>
        ))}
      </div>

      {/* ── the showcase ───────────────────────────────────────────────── */}
      <div ref={panelRef} className="ei-showcase" data-build-auto={auto ? "true" : "false"}>
        {tabs.map((tab, index) => {
          const current = index === active;
          return (
            <section
              key={tab.n}
              id={`build-panel-${tab.n}`}
              role="tabpanel"
              aria-labelledby={`build-tab-${tab.n}`}
              className="ei-pane"
              data-active={current ? "true" : "false"}
              // Hidden showcases are still in the DOM for no-JS parity, but
              // they must never be reachable or announced.
              {...(current ? {} : { inert: "" as unknown as boolean })}
            >
              <div className="ei-field">
                <p className="ei-field-pill">
                  <span className="ei-field-dot" aria-hidden="true" />
                  FIELD NOTE / {tab.n}
                </p>
                <h3 className="ei-project-name" data-set={ready ? "true" : "false"}>
                  {tab.project.name}
                </h3>
                <p className="ei-project-blurb">{tab.project.blurb}</p>
                <ul className="ei-facts" aria-label={`${tab.project.name} — real facts`}>
                  {tab.project.facts.map((fact) => (
                    <li key={fact}>
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="7.25" fill="currentColor" />
                        <path d="m4.8 8.2 2.1 2.1 4.3-4.6" stroke="#FAF9F7" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {fact}
                    </li>
                  ))}
                </ul>
                <div className="ei-actions">
                  {tab.project.tryIt ? (
                    <button type="button" className="ei-view" onClick={openAssistant}>
                      View project
                      <span aria-hidden="true">→</span>
                    </button>
                  ) : (
                    <a
                      className="ei-view"
                      href={tab.project.url}
                      target={tab.project.url.startsWith("http") ? "_blank" : undefined}
                      rel={tab.project.url.startsWith("http") ? "noopener noreferrer" : undefined}
                    >
                      View project
                      <span aria-hidden="true">→</span>
                    </a>
                  )}
                  <Link className="ei-case" href={tab.project.caseHref}>
                    {tab.project.caseLabel}
                  </Link>
                </div>
              </div>

              <div className="ei-stage" aria-label={`${tab.project.name} — real screenshots`}>
                <figure className="ei-device ei-device-desktop">
                  <div className="ei-chrome" aria-hidden="true">
                    <span className="ei-chrome-dots"><i /><i /><i /></span>
                    <span className="ei-chrome-url">{tab.project.urlLabel}</span>
                  </div>
                  {/* Genuine screenshot of the deployed interface. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tab.project.desktop.src}
                    width={tab.project.desktop.width}
                    height={tab.project.desktop.height}
                    alt={tab.project.desktop.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
                <figure className="ei-device ei-device-phone">
                  <span className="ei-phone-notch" aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tab.project.mobile.src}
                    width={tab.project.mobile.width}
                    height={tab.project.mobile.height}
                    alt={tab.project.mobile.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
              </div>

              <div className="ei-meta">
                <p className="bt-eyebrow">
                  {tab.eyebrow} · {tab.chips.join(" · ")}
                </p>
                {tab.also ? (
                  <Link className="ei-also" href={tab.also.href}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tab.also.thumb.src}
                      width={tab.also.thumb.width}
                      height={tab.also.thumb.height}
                      alt={tab.also.thumb.alt}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="ei-also-text">
                      <span className="ei-also-label">ALSO IN THIS DISCIPLINE</span>
                      <span className="ei-also-caption">{tab.also.caption}</span>
                    </span>
                    <span className="ei-also-arrow" aria-hidden="true">↗</span>
                  </Link>
                ) : (
                  <p className="ei-single">ONE REAL SYSTEM, SHOWN LIVE ABOVE</p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* ── the foot: the clock made visible ───────────────────────────── */}
      <div className="ei-foot">
        <p className="ei-foot-label">
          <span className="ei-foot-dot" aria-hidden="true" />
          Explore our capabilities
        </p>
        <div className="ei-foot-line" aria-hidden="true">
          <span
            ref={progressRef}
            className="ei-foot-fill"
            data-on={auto ? "true" : "false"}
          />
        </div>
        <span className="bt-counter" role="status" aria-live={auto ? "off" : "polite"}>
          {String(active + 1).padStart(2, "0")} / {String(tabs.length).padStart(2, "0")}
        </span>
        {auto ? (
          <button type="button" className="ei-play" onClick={stopAuto} aria-label="Pause the discipline rotation">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 6v12M15 6v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        ) : (
          <button type="button" className="ei-play" onClick={resume} aria-label="Play the discipline rotation">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5-11-6.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <button type="button" className="ei-scroll" onClick={scrollOn} aria-label="Scroll to explore the next chapter">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 5v14m0 0 6-6m-6 6-6-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span className="ei-scroll-label" aria-hidden="true">Scroll to explore</span>
      </div>
    </>
  );
}
