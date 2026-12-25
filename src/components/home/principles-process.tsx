import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { PROCESS_STAGES as STAGES } from "@/lib/process-stages";
import { PpTilt } from "./pp-tilt";
import { ScanHeading } from "./scan-heading";
import { STACK_ICONS } from "./stack-icons";
import { ProcessHologram, type HoloKind } from "./process-hologram";
import "./principles-process.css";

/** Homepage-only principles; the exclusions remain under the two doors. */
const PRINCIPLES = [
  {
    title: "Own everything",
    body: "You own the code, the domain, the data, and the decisions — not a rented black box.",
  },
  {
    title: "Smallest responsible build",
    body: "Start with the smallest useful system that is secure, maintainable, and ready to grow.",
  },
  {
    title: "Evidence over opinion",
    body: "Use real constraints, working prototypes, and measured results to guide the next decision.",
  },
  {
    title: "Ship, then measure",
    body: "Launch with a clear purpose, observe what happens, and improve from what we learn.",
  },
] as const;

/* Line icons for the four stages, drawn on a 24-unit grid. */
const HOLO: Record<string, { kind: HoloKind; label: string }> = {
  "01": { kind: "scan", label: "Magnifying glass scanning" },
  "02": { kind: "code", label: "Code brackets releasing digits" },
  "03": { kind: "launch", label: "Rocket on a launch trail" },
  "04": { kind: "meter", label: "Clock measuring performance" },
};

const ICONS: Record<string, React.ReactNode> = {
  // magnifying glass — discover
  "01": (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4 20.5 20.5" />
    </>
  ),
  // code brackets — build
  "02": (
    <>
      <path d="M8.5 7 3.5 12l5 5" />
      <path d="M15.5 7l5 5-5 5" />
      <path d="M13.8 4.5 10.2 19.5" />
    </>
  ),
  // rocket — deploy
  "03": (
    <>
      <path d="M12 3.2c3.1 2.4 4.4 5.7 4.4 9.1L14.2 15H9.8l-2.2-2.7c0-3.4 1.3-6.7 4.4-9.1Z" />
      <circle cx="12" cy="10.2" r="1.7" />
      <path d="M9.8 13.6 6.9 16.1l.2 3.3 2.7-1.4" />
      <path d="M14.2 13.6l2.9 2.5-.2 3.3-2.7-1.4" />
      <path d="M10.6 20.8 12 22.4l1.4-1.6" />
    </>
  ),
  // gauge — optimize
  "04": (
    <>
      <path d="M3.8 16a8.2 8.2 0 0 1 16.4 0" />
      <path d="M12 16.2 16.4 11.2" />
      <circle cx="12" cy="16.2" r="1.3" />
      <path d="M6.2 9.6 7.4 10.6" />
      <path d="M12 7.8V9.2" />
      <path d="M17.8 9.6 16.7 10.6" />
    </>
  ),
};

/* Official glyphs for the orbit: Python, C, TypeScript, GitHub. */
const ORBIT = { cx: 230, cy: 190, rx: 205, ry: 72 };
const TOOLS = [
  { key: "python", deg: 200 },
  { key: "c", deg: 160 },
  { key: "typescript", deg: 340 },
  { key: "github", deg: 20 },
] as const;
const NODE_DEGS = [45, 135, 225, 315] as const;
const PLANES = [
  { n: "01", y: 104, top: "#ffffff", left: "#e2f0ea", right: "#cfe7dc" },
  { n: "02", y: 156, top: "#e2f0ea", left: "#cfe7dc", right: "#bcdfcd" },
  { n: "03", y: 208, top: "#ffffff", left: "#e2f0ea", right: "#d4ebe0" },
  { n: "04", y: 260, top: "#0B7A55", left: "#075c40", right: "#094d36" },
] as const;

const PLANE_W = 140;
const PLANE_H = 58;
const PLANE_T = 12;

function onOrbit(deg: number): [number, number] {
  const r = (deg * Math.PI) / 180;
  return [ORBIT.cx + ORBIT.rx * Math.cos(r), ORBIT.cy + ORBIT.ry * Math.sin(r)];
}

/** Clean isometric stack: flat planes, one orbit ring, four tool nodes on the ring. */
function PrinciplesStack() {
  const { cx } = ORBIT;
  const ringPath = `M${ORBIT.cx - ORBIT.rx} ${ORBIT.cy} A${ORBIT.rx} ${ORBIT.ry} 0 1 0 ${ORBIT.cx + ORBIT.rx} ${ORBIT.cy} A${ORBIT.rx} ${ORBIT.ry} 0 1 0 ${ORBIT.cx - ORBIT.rx} ${ORBIT.cy}`;
  return (
    <svg
      className="pp-stack"
      viewBox="0 0 460 350"
      role="img"
      aria-label="Layered stack of the RRRTX system on an orbit with Python, C, TypeScript and GitHub, and the RRRTX mark on top"
    >
      <g className="pp-stack-body">
        <path className="pp-ring" d={ringPath} />
        <path className="pp-ring-packet" d={ringPath} pathLength={100} />

        {PLANES.slice()
          .reverse()
          .map((plane) => {
            const y = plane.y;
            return (
              <g key={plane.n} className="pp-plane">
                <polygon
                  className="pp-plane-edge"
                  points={`${cx - PLANE_W},${y} ${cx},${y + PLANE_H} ${cx},${y + PLANE_H + PLANE_T} ${cx - PLANE_W},${y + PLANE_T}`}
                  fill={plane.left}
                />
                <polygon
                  className="pp-plane-edge"
                  points={`${cx + PLANE_W},${y} ${cx},${y + PLANE_H} ${cx},${y + PLANE_H + PLANE_T} ${cx + PLANE_W},${y + PLANE_T}`}
                  fill={plane.right}
                />
                <polygon
                  className="pp-plane-top"
                  points={`${cx},${y - PLANE_H} ${cx + PLANE_W},${y} ${cx},${y + PLANE_H} ${cx - PLANE_W},${y}`}
                  fill={plane.top}
                />
              </g>
            );
          })}

        {/* the brand's own mark, centred on the top plane */}
        <image
          href="/brand/favicon.svg"
          x={cx - 20}
          y={PLANES[0].y - 20}
          width="40"
          height="40"
        />

        {NODE_DEGS.map((deg) => {
          const [x, y] = onOrbit(deg);
          return (
            <circle key={deg} className="pp-ring-dot" cx={x} cy={y} r="3" />
          );
        })}

        {TOOLS.map((tool, ti) => {
          const [x, y] = onOrbit(tool.deg);
          const meta = STACK_ICONS[tool.key];
          return (
            <g
              key={tool.key}
              className="pp-tool"
              transform={`translate(${x} ${y})`}
              role="img"
              aria-label={meta.label}
            >
              <title>{meta.label}</title>
              <circle
                className="pp-tool-ring"
                r="25"
                style={{ animationDelay: `${-ti * 0.8}s` }}
              />
              <circle className="pp-tool-disc" r="20" />
              <g transform="translate(-10.5 -10.5) scale(0.875)">
                <path className="pp-tool-icon" d={meta.d} />
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/**
 * 04 · PRINCIPLES + PROCESS — editorial rows on the left, the four stages as a
 * connected timeline of live emerald nodes on the right. Cards tilt with the
 * cursor and the rail fills with scroll where supported; without those, the
 * same composition rests still. Copy is the existing copy.
 */
export function PrinciplesProcess() {
  return (
    <section aria-label="Principles and process" className="pp-section">
      <Container>
        <div className="pp-head">
          <Reveal>
            <Kicker className="mb-4">04 — PRINCIPLES &amp; PROCESS</Kicker>
            <ScanHeading
              text="From Problem to Production"
              className="pp-heading"
            />
          </Reveal>
          <Reveal delay={0.1} className="pp-visual">
            <PpTilt className="pp-stack-tilt" strength={7}>
              <PrinciplesStack />
            </PpTilt>
          </Reveal>
        </div>

        <div className="pp-grid">
          <div className="pp-column">
            <Reveal>
              <Kicker className="mb-2">Principles</Kicker>
            </Reveal>
            <ul className="pp-rows">
              {PRINCIPLES.map((principle, index) => (
                <li key={principle.title} className="pp-row">
                  <Reveal delay={index * 0.07}>
                    <PpTilt className="pp-card">
                      <span className="pp-num" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3 className="pp-row-title">{principle.title}</h3>
                        <p className="pp-row-body">{principle.body}</p>
                      </div>
                    </PpTilt>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>

          <div className="pp-column">
            <Reveal>
              <Kicker className="mb-2">Process</Kicker>
            </Reveal>
            <div className="pp-timeline">
              <div className="pp-rail" aria-hidden="true">
                <span className="pp-rail-fill" />
              </div>
              <ol className="pp-stages">
                {STAGES.map((stage, index) => (
                  <li key={stage.number} className="pp-stage">
                    <span className="pp-node" aria-hidden="true">
                      <svg
                        className="pp-icon"
                        viewBox="0 0 24 24"
                        width="22"
                        height="22"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        focusable="false"
                      >
                        {ICONS[stage.number]}
                      </svg>
                    </span>
                    <Reveal delay={index * 0.07} className="pp-stage-body">
                      <div className="pp-stage-head">
                        <span className="pp-stage-num">{stage.number}</span>
                        <h3 className="pp-stage-title">{stage.title}</h3>
                        <span className="pp-stage-sub">{stage.subtitle}</span>
                      </div>
                      <p className="pp-stage-desc">{stage.description}</p>
                    </Reveal>
                    <div className="pp-holo-slot">
                      <Reveal delay={index * 0.07 + 0.1}>
                        <ProcessHologram
                          kind={HOLO[stage.number].kind}
                          label={HOLO[stage.number].label}
                        />
                      </Reveal>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
