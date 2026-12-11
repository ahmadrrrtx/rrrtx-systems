"use client";

import { useEffect, useRef, useState } from "react";

export type PlatformItem = {
  label: string;
  href: string;
  logo: string;
};

/**
 * Continuous logo loop for the "Listed on" strip.
 *
 * The old version rendered the list twice and translated the track by -50%,
 * which only loops if one copy is at least as wide as the strip — with four
 * chips (~465px) inside a ~1016px strip it never was, so the row repeated with
 * visible gaps and jumped at the wrap.
 *
 * Now the copy count is measured, not assumed: enough copies to cover the
 * strip plus one, and the track translates by exactly one measured copy width.
 * At that instant copy 2 sits precisely where copy 1 began, so the loop is
 * seamless at any width, with any number of platforms.
 *
 * The strip fades at both edges so chips emerge from and disappear into the
 * dark instead of being cut off. Hover/focus pauses it; reduced motion gets a
 * plain scrollable row and a single copy.
 */
export function PlatformMarquee({ items }: { items: readonly PlatformItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      const strip = track.parentElement;
      const row = track.querySelector<HTMLElement>(".footer-marquee-row");
      if (!strip || !row) return;

      const unit = row.getBoundingClientRect().width;
      if (!unit) return;

      const needed = Math.ceil(strip.clientWidth / unit) + 1;
      setCopies(Math.max(2, Math.min(needed, 12)));
      track.style.setProperty("--marquee-unit", `${unit}px`);
      // A touch over 1 copy per ~22px keeps the drift steady as width changes.
      track.style.setProperty("--marquee-duration", `${Math.max(18, Math.round(unit / 22))}s`);
    };

    // First paint, then again once the webfont has settled metrics.
    measure();
    const raf = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    const strip = track.parentElement;
    if (strip) observer.observe(strip);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [items.length]);

  const row = (copy: number) => (
    <ul className="footer-marquee-row" aria-hidden={copy > 0 ? "true" : undefined}>
      {items.map((item) => (
        <li key={`${copy}-${item.label}`}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-marquee-chip"
            tabIndex={copy > 0 ? -1 : undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- small brand marks, static assets */}
            <img src={item.logo} alt="" width={22} height={22} />
            <span>{item.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="footer-listings">
      <p className="footer-listings-label">Listed on</p>
      <div className="footer-marquee" role="region" aria-label="Listed on">
        <div ref={trackRef} className="footer-marquee-track">
          {Array.from({ length: copies }, (_, copy) => row(copy))}
        </div>
      </div>
    </div>
  );
}
