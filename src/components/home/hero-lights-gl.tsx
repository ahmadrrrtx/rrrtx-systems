"use client";

import { useEffect, useRef } from "react";

/**
 * HeroLightsGL — the living emerald light field (hero v4).
 *
 * One fullscreen quad with a custom fragment shader renders the two
 * mirrored silk-ribbon systems: layered fbm streaks flowing inward, hot
 * white-green cores along the axis, the vertical filament through the
 * mark, the eye glow, travelling pulses (arrival cycles the verbs via
 * hero:verb), and the soft mask that keeps the copy panel's zone clear.
 * Scroll compresses everything into one filament that descends and
 * powers the next chapter (--beam-p). Three.js is loaded only through
 * the dynamic import below (home-path rule).
 *
 * Gating: reduced-motion / save-data render one still frame and rest;
 * off-screen, covered (hero:covered) and hidden tabs stop the loop;
 * context loss falls back to the CSS still layer. DPR is capped for
 * weak GPUs.
 */

const VERBS = ["answer", "book", "sell"];

// glsl — the light field.
const FRAG = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uP;
uniform float uCenterX;
uniform vec2 uMouse;
uniform vec2 uRes;
uniform vec4 uPanel;
uniform vec4 uCta;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.31;
    a *= 0.5;
  }
  return v;
}
/* two-octave twin for the high-frequency fibre layer — at that scale
   octave 3 is sub-pixel, so this is visually identical and cheaper */
float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 2; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.31;
    a *= 0.5;
  }
  return v;
}

float band(float y, float c, float w) {
  float d = (y - c) / max(w, 0.0001);
  return exp(-d * d);
}

// flat interior, crisp sheet edges — silk, not fog
float sheet(float y, float c, float w) {
  float d = (y - c) / max(w, 0.0001);
  return exp(-d * d * d * d);
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vec2((uv.x - uCenterX) * aspect, uv.y - 0.5);

  float merge = smoothstep(0.0, 0.55, uP);
  float fall = smoothstep(0.45, 1.0, uP);
  p.y += fall * 0.58;

  // restrained cursor parallax
  p += uMouse * 0.018 * (1.0 - uP * 0.7);

  float t = uTime;
  float flow = t * 0.22;
  float halfW = aspect * 0.5;

  // — thick silk ribbons rooted at the mark: pinched behind the R and
  //   spreading wide toward the edges — light leaving the R in sheets.
  float ribbons = 0.0;
  float ink = 0.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float side = i < 3 ? -1.0 : 1.0;
    float si = mod(fi, 3.0);

    float k = clamp(abs(p.x) / max(halfW, 0.0001), 0.0, 1.0);
    float spread = (0.14 + si * 0.19) * side;
    float wob = sin(p.x * 1.9 + t * 0.3 + fi * 1.71) * 0.045 * (0.25 + 0.75 * k);
    float sweep = pow(smoothstep(0.03, 0.95, k), 1.35);
    float cy = spread * sweep + wob;
    cy = mix(cy, 0.0, merge);

    float w = mix(0.016, 0.115, pow(k, 1.2));
    w = mix(w, 0.014, merge);

    float b = sheet(p.y, cy, w);
    // internal streak lines flow INWARD per side: light drawn from the
    // outside toward the mark, gathering as it arrives (the R absorbs it)
    float inw = sign(p.x + 1e-4);
    float streak = fbm(vec2(p.x * 3.4 + inw * flow * 1.9 + fi * 13.7, p.y * 14.0 + fi * 7.3));
    streak = pow(streak, 2.1) * 1.6;
    float fibre = fbm2(vec2(p.x * 7.5 + inw * flow * 2.6 + fi * 3.1, p.y * 30.0 + fi * 11.7));
    streak += pow(fibre, 2.6) * 0.75;
    float gather = 1.0 + 0.5 * exp(-p.x * p.x * 5.0);
    b *= 0.22 + 1.05 * streak * gather;
    b *= smoothstep(1.35, 0.85, k);
    ribbons += b * (0.2 + 0.05 * si);

    // the ribbon's drawn hot core — a thick ray of light running the
    // sheet, hottest where it roots at the mark
    float coreLine = band(p.y, cy, w * 0.22)
      * (0.55 + 0.8 * streak) * (0.5 + 0.8 * exp(-p.x * p.x * 3.5));
    ribbons += coreLine * (0.28 + 0.06 * si);

    // ink accents: the sheet's shadowed lower edge gives the silk depth
    float edge = band(p.y, cy - w * 1.45, w * 0.55) * smoothstep(1.0, 0.55, k);
    ink += edge * (0.1 + 0.03 * si);
  }

  // — hot core along the horizontal axis: brightest where the two
  //   systems cross behind the mark, streaked tails running out.
  float cross = exp(-pow(p.x / (halfW * 0.34), 2.0));
  float coreStreak = 0.5 + 0.9 * fbm(vec2(p.x * 3.2 - flow * 2.4, 7.7));
  float core = band(p.y, 0.0, mix(0.016, 0.01, merge))
    * coreStreak * (0.85 + 1.9 * cross) * (0.75 + 0.6 * merge);
  float coreHalo = band(p.y, 0.0, 0.14) * 0.14 * coreStreak * (0.6 + 1.2 * cross);

  // — vertical filament through the mark: the spine of the story, and
  //   the ONE line that leaves the mark (emphasised below it).
  float exit = 1.0 + 0.35 * (1.0 - smoothstep(-0.45, 0.15, p.y));
  float vf = band(p.x, 0.0, 0.0032 + 0.0012 * sin(t * 0.6))
    * (0.4 + 0.75 * band(p.y, 0.0, 0.5)) * exit;
  float vfHalo = band(p.x, 0.0, 0.05) * band(p.y, 0.0, 0.55) * 0.1;

  // — the calm eye around the mark.
  vec2 q = p * vec2(1.0, 1.35);
  float glow = exp(-dot(q, q) * 7.0) * 0.42;

  // — travelling sparks: one INTO the mark, one OUT of it, at once.
  float pulses = 0.0;
  float pk = fract(t / 3.2);
  for (int s = 0; s < 2; s++) {
    float side = s == 0 ? -1.0 : 1.0;
    float travel = s == 0 ? mix(0.92, 0.1, pk) : mix(0.1, 0.92, pk);
    float dotX = side * travel * halfW;
    float pd = exp(-pow((p.x - dotX) / 0.012, 2.0)) * band(p.y, 0.0, 0.009);
    float trailX = s == 0 ? travel + 0.07 : travel - 0.07;
    float trail = exp(-pow((p.x - side * trailX * halfW) / 0.06, 2.0))
      * band(p.y, 0.0, 0.008) * 0.3;
    pulses += (pd + trail) * 0.8 * (1.0 - merge * 0.85);
  }

  float total = ribbons * (1.0 - merge * 0.55)
    + core + coreHalo
    + vf * (0.8 + 0.5 * merge) + vfHalo
    + glow + pulses;

  // — the copy panel's and the CTA rail's zones: the glow retreats so
  //   the words and buttons stay crisp.
  vec2 p0 = uPanel.xy;
  vec2 p1 = uPanel.zw;
  float mx = smoothstep(p0.x - 0.012, p0.x + 0.02, uv.x) * (1.0 - smoothstep(p1.x - 0.02, p1.x + 0.012, uv.x));
  float my = smoothstep(p0.y - 0.012, p0.y + 0.02, uv.y) * (1.0 - smoothstep(p1.y - 0.02, p1.y + 0.012, uv.y));
  vec2 c0 = uCta.xy;
  vec2 c1 = uCta.zw;
  float cxx = smoothstep(c0.x - 0.012, c0.x + 0.02, uv.x) * (1.0 - smoothstep(c1.x - 0.02, c1.x + 0.012, uv.x));
  float cyy = smoothstep(c0.y - 0.012, c0.y + 0.02, uv.y) * (1.0 - smoothstep(c1.y - 0.02, c1.y + 0.012, uv.y));
  float mask = 1.0 - 0.8 * clamp(mx * my + cxx * cyy, 0.0, 1.0);
  total *= mask;

  total = clamp(total, 0.0, 1.6);

  vec3 deep = vec3(0.008, 0.34, 0.185);
  vec3 mid = vec3(0.0, 0.66, 0.375);
  vec3 hot = vec3(0.82, 1.0, 0.9);
  vec3 col = mix(deep, mid, clamp(total * 1.15, 0.0, 1.0));
  col = mix(col, hot, clamp(pow(total, 2.0) * 0.95, 0.0, 1.0));

  float alpha = clamp(total * 1.05, 0.0, 0.9) * smoothstep(1.35, 0.95, total * 0.4 + 0.4);

  // ink accents: shadowed sheet edges between the light — light-bg depth
  float inkA = clamp(ink * 0.55, 0.0, 0.5) * (1.0 - clamp(total * 1.6, 0.0, 1.0));
  col = mix(col, vec3(0.03, 0.1, 0.07), inkA);
  alpha = max(alpha, inkA * 0.85);

  gl_FragColor = vec4(col, alpha);
}
`;

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

const dprFor = (coarse: boolean, lvl: number) =>
  Math.min(window.devicePixelRatio || 1, (coarse ? [1.1, 0.95, 0.8] : [1.25, 1.05, 0.9, 0.8])[lvl]);

const staticMode = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  // @ts-expect-error — Safari-only field
  Boolean(navigator.connection && navigator.connection.saveData);

export default function HeroLightsGL() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let raf = 0;
    let cleanup: (() => void) | null = null;
    let renderer: { render: (s: unknown, c: unknown) => void; setSize: (w: number, h: number, updateStyle?: boolean) => void; setPixelRatio: (r: number) => void; dispose: () => void; domElement: HTMLCanvasElement } | null = null;
    let uniforms: Record<string, { value: number | number[] | number[][] }> | null = null;
    let inView = true;
    let covered = false;
    let t0 = performance.now();
    let lastP: string | null = null;
    let verbIndex = 0;
    let lastVerbAt = -1e9;
    let panelRect = [0, 0, 1, 1];
    let mTop = 0;
    let mRunway = 1;
    let lastNow = 0;
    let frameAcc = 0;
    let frameCount = 0;
    let dprLevel = 0;

    // save-data / reduced-motion: rest state (drives the CSS chip pause too)
    const applyStatic = () => host.classList.toggle("is-static", staticMode());
    applyStatic();

    const writeP = (p: number) => {
      const v = p.toFixed(4);
      if (lastP === v) return;
      lastP = v;
      const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
      hero?.style.setProperty("--beam-p", v);
      document.documentElement.style.setProperty("--beam-p", v);
    };

    const measurePanel = () => {
      const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
      const panel = hero?.querySelector<HTMLElement>(".hero-copy-panel");
      const cta = hero?.querySelector<HTMLElement>(".hero-cta-col");
      if (!hero || !panel) return;
      const h = hero.getBoundingClientRect();
      const toRect = (el: HTMLElement) => {
        const b = el.getBoundingClientRect();
        return [
          (b.left - h.left) / Math.max(h.width, 1),
          1 - (b.bottom - h.top) / Math.max(h.height, 1),
          (b.right - h.left) / Math.max(h.width, 1),
          1 - (b.top - h.top) / Math.max(h.height, 1),
        ];
      };
      panelRect = toRect(panel);
      if (uniforms) {
        (uniforms.uPanel as { value: number[] }).value = panelRect;
        if (cta) {
          (uniforms.uCta as { value: number[] }).value = toRect(cta);
        }
      }
    };

    const init = async () => {
      let THREE: typeof import("three");
      try {
        THREE = await import("three");
      } catch {
        host.classList.add("is-fallback");
        return;
      }
      if (disposed) return;

      let gl: WebGLRenderingContext | null = null;
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
        }) as unknown as typeof renderer;
        gl = renderer!.domElement.getContext("webgl2") ?? renderer!.domElement.getContext("webgl");
      } catch {
        host.classList.add("is-fallback");
        return;
      }
      if (!renderer || !gl || disposed) return;

      const coarse = window.matchMedia("(pointer: coarse)").matches;
      // modest machines start one quality step down — the light field is
      // soft enough that the step is invisible next to steady motion
      const weak =
        (navigator.hardwareConcurrency || 8) <= 4 ||
        // @ts-expect-error — non-standard field
        (navigator.deviceMemory || 8) <= 4;
      if (weak) dprLevel = 1;
      renderer.setPixelRatio(dprFor(coarse, dprLevel));
      renderer.domElement.className = "hero-lights-canvas";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      uniforms = {
        uTime: { value: 0 },
        uP: { value: 0 },
        uCenterX: { value: 0.5 },
        uMouse: { value: [0, 0] },
        uRes: { value: [1, 1] },
        uPanel: { value: panelRect },
        uCta: { value: [2, 2, 3, 3] },
      };
      const material = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: uniforms as never,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      });
      scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

      const resize = () => {
        if (!renderer) return;
        const w = host.clientWidth || window.innerWidth;
        const h = host.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false);
        (uniforms!.uRes as { value: number[] }).value = [w, h];
        measurePanel();
        // the light field's convergence follows the mark's centre
        const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
        const core = hero?.querySelector<HTMLElement>(".hero-core");
        if (hero && core) {
          const hr = hero.getBoundingClientRect();
          const cr = core.getBoundingClientRect();
          const cx = (cr.left + cr.width / 2 - hr.left) / Math.max(hr.width, 1);
          (uniforms!.uCenterX as { value: number }).value = cx;
          hero.style.setProperty("--hero-center-x", `${(cx * 100).toFixed(2)}%`);
        }
        // cache scroll metrics so the draw loop never reads layout.
        // Document-absolute (rect + scrollY): offsetTop is relative to the
        // offset parent, and a stale measure mistimes the whole descent.
        const frameEl = document.querySelector<HTMLElement>(".hero-tilt-frame");
        if (hero && frameEl) {
          const fr = frameEl.getBoundingClientRect();
          const hr2 = hero.getBoundingClientRect();
          mTop = fr.top + window.scrollY;
          mRunway = Math.max(fr.height - hr2.height, 1);
        } else if (hero) {
          const hr2 = hero.getBoundingClientRect();
          mTop = hr2.top + window.scrollY;
          mRunway = hr2.height || window.innerHeight;
        }
      };
      resize();
      // fonts and late layout settle after hydration — re-measure once they do
      if (document.fonts?.ready) {
        document.fonts.ready.then(resize).catch(() => {});
      }
      window.requestAnimationFrame(resize);

      const still = () => {
        if (!renderer || !uniforms) return;
        (uniforms.uTime as { value: number }).value = 6.2; // a settled, mid-flow pose
        (uniforms.uP as { value: number }).value = 0;
        measurePanel();
        renderer.render(scene, camera);
      };

      const draw = (now: number) => {
        raf = 0;
        if (!renderer || !uniforms) return;
        const frozen = staticMode();
        const t = frozen ? 6.2 : (now - t0) / 1000;
        (uniforms.uTime as { value: number }).value = t;

        // scroll progress from cached metrics (measured on resize) —
        // the hot path never touches layout
        const p = Math.min(1, Math.max(0, (window.scrollY - mTop) / mRunway));
        (uniforms.uP as { value: number }).value = frozen ? 0 : p;
        writeP(frozen ? 0 : p);

        // adaptive quality: sustained slow frames step the buffer down
        // quickly — smoothness over sharpness; fast GPUs stay at full
        if (!frozen) {
          if (lastNow > 0) {
            frameAcc += now - lastNow;
            frameCount += 1;
            if (frameCount >= 45) {
              const avg = frameAcc / frameCount;
              frameAcc = 0;
              frameCount = 0;
              if (avg > 19 && dprLevel < 3) {
                dprLevel += 1;
                renderer.setPixelRatio(dprFor(coarse, dprLevel));
                renderer.setSize(
                  host.clientWidth || window.innerWidth,
                  host.clientHeight || window.innerHeight,
                  false,
                );
              }
            }
          }
          lastNow = now;
        }

        // verb sync: pulses arrive at the mark and the words answer
        const travel = (t % 3.2) / 3.2;
        if (!frozen && lastVerbAt <= 0.86 && travel > 0.86) {
          window.dispatchEvent(
            new CustomEvent("hero:verb", { detail: VERBS[verbIndex % VERBS.length] }),
          );
          verbIndex += 1;
        }
        lastVerbAt = travel;

        renderer.render(scene, camera);

        const active = !frozen && inView && !covered && !document.hidden;
        if (active) {
          raf = window.requestAnimationFrame(draw);
        }
      };

      const schedule = () => {
        if (!raf) raf = window.requestAnimationFrame(draw);
      };

      const remeasureScroll = () => {
        // self-healing scroll metrics, once per gesture — a stale measure
        // mistimes the whole descent
        const frameEl = document.querySelector<HTMLElement>(".hero-tilt-frame");
        const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
        if (!hero) return;
        if (frameEl) {
          const fr = frameEl.getBoundingClientRect();
          const hr = hero.getBoundingClientRect();
          mTop = fr.top + window.scrollY;
          mRunway = Math.max(fr.height - hr.height, 1);
        } else {
          const hr = hero.getBoundingClientRect();
          mTop = hr.top + window.scrollY;
          mRunway = hr.height || window.innerHeight;
        }
      };
      const onScroll = () => {
        remeasureScroll();
        schedule();
      };
      let resizeTimer = 0;
      const onResize = () => {
        // debounced: canvas re-allocation is a hitch (mobile URL-bar
        // resize fires constantly while scrolling)
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resize, 120);
      };
      const onPointer = (e: PointerEvent) => {
        if (!uniforms) return;
        const r = host.getBoundingClientRect();
        const x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
        const y = -(((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1);
        (uniforms.uMouse as { value: number[] }).value = [x, y];
        schedule();
      };
      const onVisibility = () => {
        if (!document.hidden && inView && !covered) {
          t0 = performance.now() - ((uniforms!.uTime as { value: number }).value || 0) * 1000;
          schedule();
        }
      };
      const onCovered = (event: Event) => {
        covered = Boolean((event as CustomEvent<boolean>).detail);
        if (!covered) schedule();
      };

      const io = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          if (inView) schedule();
        },
        { threshold: 0 },
      );
      io.observe(host);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      window.addEventListener("hero:covered", onCovered);
      host.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);

      // context loss → the CSS still layer takes over
      const canvas = renderer.domElement;
      const onLost = (e: Event) => {
        e.preventDefault();
        host.classList.add("is-fallback");
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
      };
      const onRestored = () => {
        host.classList.remove("is-fallback");
        t0 = performance.now();
        schedule();
      };
      canvas.addEventListener("webglcontextlost", onLost, false);
      canvas.addEventListener("webglcontextrestored", onRestored, false);

      if (staticMode()) {
        still();
      } else {
        schedule();
      }

      // cleanup registry for the outer return
      cleanup = () => {
        io.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.clearTimeout(resizeTimer);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("hero:covered", onCovered);
        host.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", onVisibility);
        canvas.removeEventListener("webglcontextlost", onLost);
        canvas.removeEventListener("webglcontextrestored", onRestored);
        if (raf) window.cancelAnimationFrame(raf);
        material.dispose();
        scene.children.forEach((c) =>
          (c as unknown as { geometry?: { dispose: () => void } }).geometry?.dispose(),
        );
        renderer?.dispose();
        canvas.remove();
      };
    };

    init();

    return () => {
      disposed = true;
      cleanup?.();
      const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
      hero?.style.removeProperty("--beam-p");
      document.documentElement.style.removeProperty("--beam-p");
    };
  }, []);

  return (
    <div ref={hostRef} className="hero-lights-gl" aria-hidden="true">
      {/* the still layer: webgl-less / pre-context state */}
      <div className="hero-lights-fallback" />
      {/* the filament's landing edge — lit by --beam-p */}
      <div className="hero-lights-footline" />
    </div>
  );
}
