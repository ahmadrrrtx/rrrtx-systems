import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import path from "node:path";
import { getWorkCase } from "@/lib/work";

/**
 * Per-case Open Graph generator (P3): the four case pages each get a real
 * 1200×630 card generated from typed catalog data — paper ground, ink type,
 * green kicker, owner-approved mark. Node runtime so the fonts load from disk.
 */
export const runtime = "nodejs";
export const alt = "RRRTX Systems — case study";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// satori does not parse woff2 ("Unsupported OpenType signature wOF2") — use
// static instances pinned from the variable fonts (build-time, small on disk).
const fontDir = path.join(process.cwd(), "src/fonts/og");
const hanken400 = readFileSync(path.join(fontDir, "HankenGrotesk-400.ttf"));
const hanken800 = readFileSync(path.join(fontDir, "HankenGrotesk-800.ttf"));
const mono400 = readFileSync(path.join(fontDir, "JetBrainsMono-400.ttf"));
const mono500 = readFileSync(path.join(fontDir, "JetBrainsMono-500.ttf"));

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(buffer.byteOffset, byteOffsetEnd(buffer)) as ArrayBuffer;
}
function byteOffsetEnd(buffer: Buffer): number {
  return buffer.byteOffset + buffer.byteLength;
}

const fonts = [
  { name: "Hanken", data: toArrayBuffer(hanken400), weight: 400 as const, style: "normal" as const },
  { name: "Hanken", data: toArrayBuffer(hanken800), weight: 800 as const, style: "normal" as const },
  { name: "Mono", data: toArrayBuffer(mono400), weight: 400 as const, style: "normal" as const },
  { name: "Mono", data: toArrayBuffer(mono500), weight: 500 as const, style: "normal" as const },
];

const markPaths = [
  "M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z",
  "M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z",
  "M11.92 21.16 L12.12 40.51 L22.55 31.8 Z",
];

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const item = getWorkCase(slug);
  if (!item) return new Response(null, { status: 404 });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#FAF9F7",
          color: "#101210",
          fontFamily: "Hanken",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="56" height="56" viewBox="0 0 48 48" aria-hidden="true">
            <g fill="#0B7A55">
              {markPaths.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          </svg>
          <span
            style={{
              fontFamily: "Mono",
              fontSize: 26,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#3A403C",
            }}
          >
            {item.label}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span
            style={{
              fontSize: 72,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              maxWidth: "1000px",
            }}
          >
            {item.title}
          </span>
          {item.facts ? (
            <span style={{ fontFamily: "Mono", fontSize: 28, color: "#3A403C" }}>
              {item.facts}
            </span>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "Mono",
            fontSize: 24,
            color: "#3A403C",
          }}
        >
          <span>{item.clientName}</span>
          <span style={{ color: "#101210", letterSpacing: "0.04em" }}>
            RRRTX SYSTEMS
          </span>
        </div>
      </div>
    ),
    { width: size.width, height: size.height, fonts },
  );
}
