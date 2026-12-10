"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Logo } from "./logo";
import { PRIMARY_NAV } from "./nav";

/** Scroll offset after which the header reports itself as "reading". */
const DOCK_AT = 40;

/**
 * Candidate header — "editorial dock".
 *
 * Hover-only: the item under the cursor rises onto a small rounded paper box
 * with a soft shadow. Nothing else in the nav moves, and a pointer anywhere
 * outside an item (the hero, the page body) has no effect at all.
 *
 * The shell keeps the legacy mobile menu so the mobile expansion, the progress
 * line and `--site-header-height` measured from `offsetHeight` all behave
 * exactly as tested.
 */
export function SiteHeaderDock() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [scrolled, setScrolled] = useState(false);
  const [overInk, setOverInk] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // ── shell behaviour: pinned, transparent, measured height ─────────────────
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty("--site-header-height", `${header.offsetHeight}px`);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(header);
    window.addEventListener("resize", measure, { passive: true });
    measure();
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
      root.style.removeProperty("--site-header-height");
    };
  }, [menuOpen]);

  // The header stays pinned and transparent; this only publishes the fact that
  // the page has been scrolled, which the veil and tests read.
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > DOCK_AT);
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The header is transparent, so over a dark section its ink text would vanish.
  // Sample the element actually painted under the bar and flip to the light
  // treatment when that element belongs to an `.on-ink` block (CTA band, footer).
  useEffect(() => {
    let ticking = false;

    const detect = () => {
      const header = headerRef.current;
      if (!header) return;
      const rect = header.getBoundingClientRect();
      const y = Math.min(Math.max(rect.top + rect.height / 2, 1), window.innerHeight - 2);
      const x = Math.min(window.innerWidth / 2, window.innerWidth - 8);
      const under = document.elementsFromPoint(x, y).find((el) => !header.contains(el));
      setOverInk(Boolean(under?.closest(".on-ink")));
    };

    const schedule = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        detect();
      });
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // ── hover box ─────────────────────────────────────────────────────────────
  // Hover-only, CSS-transitioned: no rAF loop, no spring. A cursor anywhere
  // outside an item must never move the nav.
  const [hovered, setHovered] = useState<number | null>(null);

  // Keyboard focus raises the item too, so hover is never the only way to
  // reach the strong state.

  return (
    <header
      ref={headerRef}
      data-site-header
      data-nav-variant="dock"
      data-over-ink={overInk ? "true" : undefined}
      data-scrolled={scrolled ? "true" : undefined}
      className={cn(
        // Transparent by design: the page reads straight through the bar.
        // It only gains a surface when the mobile menu is open, because the
        // expanded panel needs something opaque behind it.
        "sticky top-0 z-50 w-full transition-colors duration-300 ease-[var(--ease-brand)]",
        menuOpen ? "border-b border-line bg-paper" : "border-b border-transparent bg-transparent",
      )}
    >
      <div aria-hidden className="nav-dock-veil" />
      <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between gap-6 px-6">
        <Link href="/" aria-label="RRRTX Systems — home" className="shrink-0">
          <Logo variant={overInk && !menuOpen ? "dark" : "light"} priority />
        </Link>

        {/* ── desktop dock ── */}
        <nav aria-label="Primary" className="hidden min-[900px]:block">
          <ul
            ref={listRef}
            data-nav-dock
            onPointerLeave={() => setHovered(null)}
            className="flex items-center gap-1 rounded-md border border-transparent p-1"
          >
            {PRIMARY_NAV.map((item, index) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    ref={(node) => {
                      itemRefs.current[index] = node;
                    }}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    data-dock-active={hovered === index ? "true" : undefined}
                    onPointerEnter={() => setHovered(index)}
                    onFocus={() => setHovered(index)}
                    onBlur={() => setHovered(null)}
                    className={cn(
                      // Padding, radius and the transition all live in
                      // .nav-dock-item, so the hover state is pure compositor
                      // work — no per-frame reflow of the row.
                      "nav-dock-item text-small",
                      active ? "text-ink" : "text-ink/70",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden min-[900px]:block">
          <Button href="/contact" size="sm">
            Start a project
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line min-[900px]:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true" fill="none">
            {menuOpen ? (
              <path d="M2 2L16 12M16 2L2 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            ) : (
              <path d="M0 1h18M0 7h18M0 13h18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      <div id="mobile-nav" hidden={!menuOpen} className="border-t border-line bg-paper min-[900px]:hidden">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-1 px-6 py-4">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "rounded-md px-3 py-3 text-h3 font-bold",
                  active ? "text-green" : "text-ink hover:bg-paper-2",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="mt-3 px-3">
            <Button href="/contact" className="w-full">
              Start a project
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
