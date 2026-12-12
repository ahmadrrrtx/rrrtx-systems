"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import "./build-tabs.css";

export type BuildTab = {
  /** "01" — the index shown in the tab, the field note and the counter. */
  n: string;
  /** Tab label, e.g. "Storefronts & Websites". */
  name: string;
  /** Two-line headline inside the panel. */
  title: string;
  /** One line of subcopy. */
  note: string;
  /** Discipline / mode line, e.g. "COMMERCE & WEB / COD-FIRST". */
  eyebrow: string;
  chips: string[];
  /** The two case cards that form this tab's deck. */
  cards: {
    href: string;
    window: string;
    caption: string;
    /** The rotated stamp over the back card. */
    stamp: string;
    mock: "storefront" | "site" | "agent" | "automation" | "dashboard";
  }[];
  href: string;
  action: string;
};

const PASS_MS = 6500;
/** How long the chapter must be settled before the pass starts. */
const SETTLE_MS = 900;

/**
 * "What we build" — a tabbed panel with a deck of case cards.
 *
 * Scroll contract: this chapter owns exactly one automatic behaviour — the tab
 * clock. Nothing here listens to scroll, animates on scroll, or intercepts it.
 * The card holds with plain CSS sticky (see build-tabs.css) and the page keeps
 * its normal scroll speed throughout. Tests assert the page still scrolls
 * freely through this section.
 *
 * The five panels are server-rendered in full, so the section is readable,
 * linkable and printable before any JavaScript runs. CSS-only, the first tab is
 * presented and the rest are hidden but present (`.bt-panel` display rules key
 * off `data-active`), which means no-JS shows one honest panel rather than five
 * stacked ones.
 *
 * Enhancement (this file, after hydration):
 * - Tab strip becomes a real tablist: arrow keys move, Home/End jump, focus
 *   follows selection (automatic activation), and each panel is labelled by its
 *   own tab.
 * - A 2px green progress line fills under the active tab across PASS_MS. The
 *   auto-advance stops for good on any interaction and offers a visible pause
 *   control while it runs (WCAG 2.2.2). It also never runs under
 *   `prefers-reduced-motion`.
 * - Clicking the back card of a deck swaps it to the front; the front card's
 *   link is the only tab stop, so the deck cannot produce duplicate stops.
 * - Font effect: the headline "sets" itself on change — each word rises into
 *   place with a short stagger and the variable weight axis settles from 800 to
 *   750. It is one class toggle, so it costs no extra paint work beyond the
 *   transform, and it is suppressed under reduced motion.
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

  // Hydration: the tablist semantics and the "settle" animation are enhancement
  // only, so they are enabled a frame after mount to avoid a flash of unstyled
  // animation on first paint.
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
    activeRef.current = bounded;
    setActive(bounded);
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
   * Sticky is opt-in and measured.
   *
   * A sticky card pins by its top edge, so if the card is taller than the
   * viewport its bottom — the deck and its link — stays permanently below the
   * fold. Measure instead of assuming: only cards that fit get sticky, and
   * everything else (phones, short laptops, enlarged text) stays in flow where
   * the whole chapter can be scrolled. Re-measured on resize and on text zoom.
   */
  useEffect(() => {
    const section = panelRef.current?.closest<HTMLElement>(".capabilities-section");
    if (!section) return;

    const measure = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        section.dataset.capSticky = "off";
        return;
      }
      // Measure the CONTENT, not the section box: once sticky is on, the box is
      // forced to 100svh, so measuring the box would flip this guard on and off
      // forever. Content height is invariant to the sticky state.
      const container = section.firstElementChild as HTMLElement | null;
      const style = getComputedStyle(section);
      const content =
        (container?.getBoundingClientRect().height ?? 0) +
        parseFloat(style.paddingTop || "0") +
        parseFloat(style.paddingBottom || "0");
      // A little headroom for the browser chrome that svh accounts for.
      // Fit under the dock: a card that needs the header's height too is a card
      // whose kicker would sit behind the nav.
      const header = document.querySelector<HTMLElement>("[data-site-header]");
      const headerH = header?.offsetHeight ?? 0;
      const slack = window.innerHeight - headerH - 8 - content;
      const fits = content > 0 && slack >= 0;
      /*
       * A card that overflows the viewport by a little does not have to give up
       * the sticky card gesture. The hero card gets its lift from exactly this
       * arithmetic: it is taller than the window, so it pins by its BOTTOM edge
       * (a negative sticky top) and the remaining travel carries it up and out
       * of the way. We borrow that, but only for a small overflow — a phone
       * card is hundreds of pixels too tall, and bottom-pinning one of those
       * would strand its headline off-screen. Those stay in ordinary flow.
       */
      const lift = !fits && slack >= -220;
      section.dataset.capSticky = fits ? "on" : lift ? "lift" : "off";
      // The span wrapper sizes itself from this, so it never reserves more space
      // than the card needs. The flag is written last and only when it changes,
      // so the ResizeObserver below cannot loop on its own writes.
      const span = section.parentElement;
      if (span) {
        span.style.setProperty("--cap-card-h", `${Math.round(content)}px`);
        // Only a card that fully fits reserves hold space; a lifting card gets
        // its travel from its own overflow, so it must not reserve any.
        const next = fits ? "hold" : "inline";
        if (span.dataset.capSpan !== next) span.dataset.capSpan = next;
      }
    };

    measure();
    window.addEventListener("resize", measure, { passive: true });
    // Enlarged text changes the height without a resize event.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(section);
    return () => {
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, []);

  /**
   * The clock runs only while the chapter is actually on screen and settled.
   * Because the chapter is sticky, that is also what makes "stop here and it
   * plays itself" true: arrive, and the tabs walk; scroll away, and they hold
   * where they are without spending the reader's takeover flag.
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

  /** The play control re-arms the pass from the current tab. */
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
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      ArrowDown: active + 1,
      ArrowUp: active - 1,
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

  return (
    <div
      ref={panelRef}
      className="build-panel"
      data-build-ready={ready ? "true" : "false"}
      data-build-auto={auto ? "true" : "false"}
    >
      {/* The strip fuses with the panel: the active tab loses its bottom
          border and takes the panel's paper, so it reads as a notch cut into
          the panel edge rather than a button sitting above it. */}
      <div
        ref={listRef}
        className="bt-strip"
        role="tablist"
        aria-label="What we build"
        onKeyDown={onKeyDown}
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
            className="bt-tab"
            data-active={index === active ? "true" : "false"}
            onClick={() => onTabClick(index)}
          >
            <span className="bt-tab-n" aria-hidden="true">{tab.n}</span>
            <span className="bt-tab-label">{tab.name}</span>
            {/* Progress lives in the active tab only: a 2px fill that tracks
                the six-second dwell before the next panel. */}
            <span className="bt-tab-progress" aria-hidden="true">
              <span ref={index === active ? progressRef : undefined} data-on={index === active ? "true" : "false"} />
            </span>
          </button>
        ))}
      </div>

      <div className="bt-stage">
        <div className="bt-rail" aria-hidden="true">
          <span>BUILT, NOT JUST PROMISED</span>
          <span>SELECTED SYSTEMS / 01—{String(tabs.length).padStart(2, "0")}</span>
        </div>

        {tabs.map((tab, index) => {
          const current = index === active;
          return (
            <section
              key={tab.n}
              id={`build-panel-${tab.n}`}
              role="tabpanel"
              aria-labelledby={`build-tab-${tab.n}`}
              className="bt-pane"
              data-active={current ? "true" : "false"}
              // Hidden panels are still in the DOM for no-JS parity, but they
              // must never be reachable or announced.
              {...(current ? {} : { inert: "" as unknown as boolean })}
            >
              <div className="bt-copy">
                <p className="bt-eyebrow">
                  FIELD NOTE / {tab.n} · {tab.cards.length} SYSTEMS
                </p>
                <h3 className="bt-title" data-set={ready ? "true" : "false"}>
                  {tab.title.split("\n").map((line, i) => (
                    <span className="bt-title-line" key={i} style={{ ["--i" as string]: i }}>
                      {line}
                    </span>
                  ))}
                </h3>
                <p className="bt-note">{tab.note}</p>
                <p className="bt-mode">{tab.eyebrow}</p>
                <ul className="bt-chips" aria-label={`${tab.name} evidence`}>
                  {tab.chips.map((chip) => <li key={chip}>{chip}</li>)}
                </ul>
                <div className="bt-actions">
                  <Link className="bt-link" href={tab.href}>
                    {tab.action}
                    <span aria-hidden="true">↗</span>
                  </Link>
                  <Link className="bt-secondary" href="/contact">Start a project</Link>
                </div>
              </div>

              <Deck cards={tab.cards} instantKey={index} />
            </section>
          );
        })}

        <div className="bt-foot">
          <div className="bt-dots" aria-hidden="true">
            {tabs.map((tab, index) => (
              <span key={tab.n} data-on={index === active ? "true" : "false"} />
            ))}
          </div>
          <span className="bt-counter" role="status" aria-live={auto ? "off" : "polite"}>
            {String(active + 1).padStart(2, "0")} / {String(tabs.length).padStart(2, "0")}
          </span>
          {auto ? (
            <button type="button" className="bt-pause" onClick={stopAuto} aria-label="Pause the panel rotation">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 6v12M15 6v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          ) : (
            <button type="button" className="bt-pause" onClick={resume} aria-label="Play the panel rotation">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5-11-6.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * A two-card deck: the front card is the tab stop, the back card peeks out
 * behind it and swaps to the front on click. Only one link is reachable at a
 * time — the back card is inert until it is promoted.
 */
function Deck({ cards, instantKey }: { cards: BuildTab["cards"]; instantKey: number }) {
  const [front, setFront] = useState(0);
  // A tab change presents its own first card; reset when the deck's owner moves.
  useEffect(() => {
    setFront(0);
  }, [instantKey]);

  return (
    <div className="bt-deck" data-deck>
      {cards.map((card, index) => {
        const isFront = index === front;
        return (
          <div
            key={card.href}
            className="bt-card"
            data-front={isFront ? "true" : "false"}
          >
            <div className="bt-window">
              <div className="bt-window-chrome" aria-hidden="true">
                <span className="bt-dots-3"><i /><i /><i /></span>
                <span>{card.window}</span>
              </div>
              <CardMock kind={card.mock} />
            </div>
            <p className="bt-card-caption">{card.caption}</p>
            <span className="bt-stamp" aria-hidden="true">{card.stamp}</span>
            {isFront ? (
              <Link className="bt-card-link" href={card.href}>
                Open this system <span aria-hidden="true">↗</span>
              </Link>
            ) : (
              /* The only focusable thing on the back card, and it lives in the
                 corner that actually peeks out — so it is both visible and
                 clickable rather than buried under the front card. */
              <button
                type="button"
                className="bt-swap-peek"
                onClick={() => setFront(index)}
                aria-label={`Bring ${card.caption.split(" · ")[0]} to the front`}
              >
                <span aria-hidden="true">⇄</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Pure HTML/SVG previews — no images, no network requests, and no pretending
 * these are live screenshots. Same approach as the section they replace.
 */
function CardMock({ kind }: { kind: BuildTab["cards"][number]["mock"] }) {
  if (kind === "storefront") {
    return (
      <div className="bt-mock bt-mock-shop" role="img" aria-label="Janjua storefront preview: cricket bat, cash on delivery, order on WhatsApp.">
        <div className="bt-mock-top"><b>JANJUA <span>/ SPORTS</span></b><span>STORE / 01</span></div>
        <div className="bt-shop">
          <svg viewBox="0 0 72 112" fill="none" aria-hidden="true" className="bt-bat">
            <path d="M40 5 31 38l-7 11-7 43c-.7 4 1.7 7 5.8 8l9.1 2c4 .8 7-1.3 7.8-5l8-43-2-12 6.4-34-12-3Z" fill="#FAF9F7" stroke="#101210" strokeWidth="2" />
            <path d="m40 7 11 3-4 18-11-2 4-19ZM28 59l15 3-3 15-15-3 3-15Z" fill="#0B7A55" />
          </svg>
          <div>
            <span className="bt-mock-eyebrow">FEATURED</span>
            <strong>Cricket Bat · Eng</strong>
            <span className="bt-price">Rs 8,500</span>
          </div>
        </div>
        <div className="bt-grid" aria-hidden="true">
          {["Gloves", "Pads", "Balls", "Bags"].map((tile) => (
            <span key={tile}><i />{tile}</span>
          ))}
        </div>
        <div className="bt-mock-bottom"><span className="bt-badge">COD</span><span>Order on WhatsApp →</span></div>
      </div>
    );
  }
  if (kind === "site") {
    return (
      <div className="bt-mock bt-mock-site" role="img" aria-label="Love Bites website preview: three branch menus, no cart.">
        <div className="bt-mock-top"><b>LOVE BITES <span>/ MENU</span></b><span>LOCAL / 03</span></div>
        <div className="bt-menu-tabs"><span data-on="true">Chiniot</span><span>Sargodha</span><span>Faisalabad</span></div>
        {["ROYAL CRUST", "SMOKE STACK", "LAVA CAKE"].map((line, i) => (
          <div className="bt-menu-row" key={line}><span>0{i + 1}</span><b>{line}</b><i /><span>—</span></div>
        ))}
      </div>
    );
  }
  if (kind === "agent") {
    return (
      <div className="bt-mock bt-mock-term" role="img" aria-label="Terminal preview: an agent polling twenty-five feeds on a schedule.">
        <div className="bt-term-line"><span>$</span> fetch --feeds 25</div>
        <div className="bt-term-line bt-dim">polling 25 sources…</div>
        <div className="bt-term-line"><span>✓</span> 19 new items</div>
        <div className="bt-term-line"><span>✓</span> digest written</div>
        <div className="bt-term-line bt-dim">cost $0.00 · $7/mo infra</div>
      </div>
    );
  }
  if (kind === "automation") {
    return (
      <div className="bt-mock bt-mock-flow" role="img" aria-label="Automation preview: a three-module scenario from form to inbox.">
        {["FORM", "SCENARIO", "INBOX"].map((node, i) => (
          <div className="bt-flow-node" key={node} data-on={i === 1 ? "true" : "false"}>
            <span>0{i + 1}</span>{node}
          </div>
        ))}
        <p className="bt-flow-note">3 modules · scheduled · blueprint published</p>
      </div>
    );
  }
  return (
    <div className="bt-mock bt-mock-desk" role="img" aria-label="Dashboard preview: a daily owner digest with revenue and handoff log.">
      <div className="bt-mock-top"><b>RRRTX DESK <span>/ DIGEST</span></b><span>TODAY</span></div>
      <div className="bt-desk-row"><span>Jobs booked</span><b>18</b></div>
      <div className="bt-desk-row"><span>Revenue captured</span><b>AED 4,120</b></div>
      <div className="bt-desk-row"><span>Human handoffs</span><b>3</b></div>
      <div className="bt-mock-bottom"><span className="bt-badge">LIVE</span><span>sent 07:00</span></div>
    </div>
  );
}
