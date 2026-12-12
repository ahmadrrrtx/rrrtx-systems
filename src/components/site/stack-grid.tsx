// From Uiverse.io by saritha_7555 - https://uiverse.io/saritha_7555/calm-panda-22
// MIT License, Copyright (c) McHaXYT (McHaXYT), saritha_7555 (Aryan Kadamba)
//
// Adapted for the About page stack: the single floating HTML5 logo with a dark
// tooltip becomes a grid of the twelve tools, each with its official brand mark
// and its own tooltip. The look and behaviour are the original's — the mark
// floats, lifts and brightens under the pointer, and the label rises into place
// with the little arrow beneath it — re-toned from amber-on-dark to this site's
// ink surface with the brand colour arriving only on hover.
//
// One deliberate departure: the original swims the logo up and down forever
// ("animate-sway-float"). Twelve of those at once is a distraction on an
// otherwise still page, so the float is replaced with a hover lift. The tooltip,
// the glow and the transition are unchanged.
import Link from "next/link";
import { getStackIcon } from "@/lib/stack-icons";
import "./stack-grid.css";

export type StackTool = { name: string; category: string; note: string };

/** Staggered float delays, so the grid breathes rather than pulsing in sync. */
const DELAYS = [0, 0.35, 0.7, 0.15, 0.5, 0.85, 0.25, 0.6, 0.95, 0.1, 0.45, 0.8];

export function StackGrid({ tools }: { tools: readonly StackTool[] }) {
  return (
    <ul className="stackgrid">
      {tools.map((tool, index) => {
        const icon = getStackIcon(tool.name);
        return (
          <li key={tool.name} className="stackgrid-item">
            <Link
              href="/systems"
              className="stackgrid-link"
              /* The visible label is duplicated by the tooltip; give the link a
                 single, unambiguous name instead of reading both. */
              aria-label={`${tool.name} — ${tool.category}`}
            >
              <span className="stackgrid-glow" aria-hidden="true" />
              {icon ? (
                <svg
                  className="stackgrid-mark"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  role="img"
                  aria-hidden="true"
                  focusable="false"
                  style={{
                    ["--brand" as string]: icon.hex,
                    ["--delay" as string]: `${DELAYS[index % DELAYS.length]}s`,
                  }}
                >
                  <title>{icon.title}</title>
                  <path d={icon.path} />
                </svg>
              ) : (
                <span className="stackgrid-fallback" aria-hidden="true">
                  {tool.name.slice(0, 1)}
                </span>
              )}

              <span className="stackgrid-name">{tool.name}</span>
              <span className="stackgrid-cat">{tool.category}</span>

              {/* The tooltip: label + arrow, exactly the original's shape. */}
              <span className="stackgrid-tip" aria-hidden="true">
                <span className="stackgrid-tip-label">{tool.name}</span>
                <span className="stackgrid-tip-arrow" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
