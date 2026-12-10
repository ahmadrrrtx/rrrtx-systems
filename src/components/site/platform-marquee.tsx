"use client";

import { useEffect, useRef } from "react";

export type PlatformItem = {
  label: string;
  href: string;
  logo: string;
};

/**
 * Continuous logo marquee for the "Listed on" strip.
 *
 * The list is rendered twice inside one track and the track is translated from
 * 0 to -50% — at that point the second copy sits exactly where the first began,
 * so the loop is seamless with no jump and no measurement in JS.
 *
 * Pauses on hover and on keyboard focus (so a slowed-down visitor can click a
 * chip), and stops entirely under `prefers-reduced-motion`, where it becomes a
 * normal centred row. Both copies of the links are given the same accessible
 * name only once — the duplicate is aria-hidden so screen readers and the tab
 * order see each platform a single time.
 */
export function PlatformMarquee({ items }: { items: readonly PlatformItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Speed is derived from content width so a longer list does not race.
  useEffect(() => {
    const track = trackRef.current;
    const wrap = wrapRef.current;
    if (!track || !wrap) return;

    const apply = () => {
      const half = track.scrollWidth / 2;
      if (!half) return;
      const seconds = Math.max(24, Math.round(half / 22));
      track.style.setProperty("--marquee-duration", `${seconds}s`);
    };

    apply();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(apply);
    observer.observe(track);
    return () => observer.disconnect();
  }, [items.length]);

  const row = (copy: number) => (
    <ul
      className="footer-marquee-row"
      aria-hidden={copy === 1 ? "true" : undefined}
      aria-label={copy === 0 ? undefined : undefined}
    >
      {items.map((item) => (
        <li key={`${copy}-${item.label}`}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-marquee-chip"
            tabIndex={copy === 1 ? -1 : undefined}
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
      <div ref={wrapRef} className="footer-marquee" role="region" aria-label="Listed on">
        <div ref={trackRef} className="footer-marquee-track">
          {row(0)}
          {row(1)}
        </div>
      </div>
    </div>
  );
}
