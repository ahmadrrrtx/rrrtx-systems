"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Container } from "./container";
import { Logo } from "./logo";
import { PRIMARY_NAV } from "./nav";

/**
 * Sticky header: solid paper + 1px line after 40px; hides on scroll down,
 * reveals on scroll up. Mobile: disclosure menu.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // The global progress line follows the whole header, including the mobile
  // menu when expanded. Measuring on resize/menu changes also handles text zoom.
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

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 40);
        // hide only when scrolling down past 120px; never while menu is open;
        // never under reduced motion (M10 — motion is opt-out, state is not)
        setHidden(!reduced && !menuOpen && y > 120 && y > lastY + 4);
        lastY = y;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // close the mobile menu when the route changes (render-phase adjustment)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  return (
    <header
      ref={headerRef}
      data-site-header
      data-header-hidden={hidden && !menuOpen ? "true" : undefined}
      className={cn(
        "sticky top-0 z-50 w-full transition-[transform,background-color,border-color] duration-300 ease-[var(--ease-brand)]",
        hidden && !menuOpen ? "-translate-y-full" : "translate-y-0",
        scrolled || menuOpen
          ? "border-b border-line bg-paper"
          : "border-b border-transparent bg-paper",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="RRRTX Systems — home" className="shrink-0">
          <Logo priority />
        </Link>

        <nav aria-label="Primary" className="hidden min-[900px]:block">
          <ul className="flex items-center gap-7">
            {PRIMARY_NAV.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "text-small transition-colors duration-200",
                      active ? "text-ink" : "text-ink/70 hover:text-ink",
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
      </Container>

      <div id="mobile-nav" hidden={!menuOpen} className="border-t border-line bg-paper min-[900px]:hidden">
        <Container className="flex flex-col gap-1 py-4">
          {PRIMARY_NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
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
        </Container>
      </div>
    </header>
  );
}
