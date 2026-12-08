import type { ReactNode } from "react";

/**
 * The hand-built inline SVG poster — SERVER component (pure markup, no
 * hooks): its compiled JSX stays out of the client bundle (initial-JS
 * budget, CHAPTERS-PLAN §L) while the markup ships in SSR HTML as the
 * LCP visual. HeroStage wraps it in the crossfade layer.
 */
export function PosterPlate(): ReactNode {
  const markPaths = (
    <>
      <path d="M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z" />
      <path d="M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z" />
      <path d="M11.92 21.16 L12.12 40.51 L22.55 31.8 Z" />
    </>
  );
  return (
    <svg
      viewBox="0 0 640 480"
      fill="none"
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      {/* ground contact shadow */}
      <ellipse cx="322" cy="352" rx="148" ry="13" fill="#101210" opacity="0.06" />

      {/* connectors: card → core (green-soft, matching the scene tubes) */}
      <path d="M214 113 C 252 132 252 178 272 208" stroke="#e6f2ec" strokeWidth="2.5" />
      <path d="M432 107 C 402 128 400 168 376 202" stroke="#e6f2ec" strokeWidth="2.5" />
      <path d="M436 329 C 408 318 398 298 378 278" stroke="#e6f2ec" strokeWidth="2.5" />

      {/* core: green extrusion edge behind the ink face (mirrors the 3D materials) */}
      <g transform="translate(217.4 137.4) scale(4.4)" fill="#0b7a55">
        {markPaths}
      </g>
      <g transform="translate(214.4 134.4) scale(4.4)" fill="#101210">
        {markPaths}
      </g>
      <circle cx="320" cy="240" r="9" fill="#0b7a55" />

      {/* pulse dots on each connector */}
      <circle cx="245" cy="158" r="5" fill="#0b7a55" />
      <circle cx="404" cy="142" r="5" fill="#0b7a55" />
      <circle cx="408" cy="308" r="5" fill="#0b7a55" />

      {/* Card A — customer. Outer g takes the CSS float; inner g keeps the tilt. */}
      <g className="poster-card poster-card-1">
        <g transform="rotate(-4 119 113)">
          <rect x="24" y="60" width="190" height="106" rx="10" fill="#faf9f7" stroke="#101210" strokeWidth="1.5" />
          <circle cx="198" cy="76" r="4" fill="#0b7a55" />
          <text x="38" y="96" fontSize="13" fill="#101210" className="font-mono">AC not cooling —</text>
          <text x="38" y="116" fontSize="13" fill="#101210" className="font-mono">Business Bay</text>
          <text x="38" y="146" fontSize="11" fill="#4a4d48" className="font-mono">19:12</text>
        </g>
      </g>

      {/* Card B — agent */}
      <g className="poster-card poster-card-2">
        <g transform="rotate(4 527 107)">
          <rect x="432" y="54" width="190" height="106" rx="10" fill="#faf9f7" stroke="#101210" strokeWidth="1.5" />
          <circle cx="606" cy="70" r="4" fill="#0b7a55" />
          <text x="446" y="92" fontSize="13" fill="#101210" className="font-mono">Booked · Tue 10:00 ✓</text>
          <text x="446" y="124" fontSize="10" fill="#0b7a55" className="font-mono">reply in 8s · EN·AR·HI·UR</text>
        </g>
      </g>

      {/* Card C — owner */}
      <g className="poster-card poster-card-3">
        <g transform="rotate(-3 531 329)">
          <rect x="436" y="276" width="190" height="106" rx="10" fill="#faf9f7" stroke="#101210" strokeWidth="1.5" />
          <circle cx="610" cy="292" r="4" fill="#0b7a55" />
          <text x="450" y="312" fontSize="13" fill="#101210" className="font-mono">Today: 11 inquiries</text>
          <text x="450" y="332" fontSize="13" fill="#101210" className="font-mono">4 booked</text>
          <text x="450" y="360" fontSize="10.5" fill="#0b7a55" className="font-mono">≈ AED 1,400 captured</text>
        </g>
      </g>
    </svg>
  );
}
