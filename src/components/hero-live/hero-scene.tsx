"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Live scene (docs/CHAPTERS-PLAN.md §E) — raw three.js, one canvas,
 * mounted by the hero-stage loader gates; poster stays beneath.
 *
 * Core: extruded RRRTX mark (ink lids / green walls, scale → 2.19 tall,
 * depth 0.34, bevel 0.025, base rot.y −0.18). Cards: 1.955×1.0925 planes
 * with 512×288 CanvasTextures (mono ≥22px). Connectors: quadratic tubes
 * (green-soft). Pulse: r0.035 sphere on A→core→B→core→C→core ≈7s,
 * arrivals dispatch `hero:verb`. Particles: ONE THREE.Points (≤140,
 * opacity 0.22, vertexColors, sprite map, drift toward core + wrap).
 *
 * Loop discipline (r3f pitfalls, applied by hand): mutate refs only,
 * frame deltas, shared geometry/materials, scratch vectors, no setState
 * per frame; pause via IO + visibilitychange; dispose on unmount;
 * EMA auto-degrade (>22ms → DPR1 + rim off, >26ms → unmount → poster).
 */

const INK = 0x101210;
const GREEN = 0x0b7a55;
const GREEN_SOFT = 0xe6f2ec;
const PAPER = "#faf9f7";
const INK_HEX = "#101210";
const GREEN_HEX = "#0b7a55";
const META_HEX = "#4a4d48";

/** Exact paths from public/brand/mark.svg (viewBox 0 0 48 48, y-down). */
const MARK_PATHS = [
  "M4 8 L10.57 15.16 L28.73 15.35 L29.89 17.87 L27.57 20 L32.6 25.03 L37.24 19.61 L36.85 13.03 L32.02 8.39 Z",
  "M14.05 17.67 L35.11 39.15 L43.81 39.15 L22.74 17.67 Z",
  "M11.92 21.16 L12.12 40.51 L22.55 31.8 Z",
];

/** Scratch vectors — never allocate inside the loop. */
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _rayNdc = new THREE.Vector2();

type CardLine = { t: string; c: string; s: number };
type CardDef = {
  verb: string;
  pos: [number, number, number];
  rotY: number;
  lines: CardLine[];
};

const CARDS: CardDef[] = [
  {
    verb: "answer",
    pos: [-1.55, 0.78, -0.3],
    rotY: 0.32,
    lines: [
      { t: "AC not cooling —", c: INK_HEX, s: 26 },
      { t: "Business Bay", c: INK_HEX, s: 26 },
      { t: "19:12", c: META_HEX, s: 22 },
    ],
  },
  {
    verb: "book",
    // Set back in depth so the tilted outer edge stays inside the 4:3 stage.
    pos: [1.55, 0.62, -0.3],
    rotY: -0.32,
    lines: [
      { t: "Booked · Tue 10:00 ✓", c: INK_HEX, s: 34 },
      { t: "reply in 8s · EN·AR·HI·UR", c: GREEN_HEX, s: 28 },
    ],
  },
  {
    verb: "sell",
    pos: [1.05, -1.02, -0.42],
    rotY: -0.22,
    lines: [
      { t: "Today: 11 inquiries", c: INK_HEX, s: 34 },
      { t: "4 booked", c: INK_HEX, s: 34 },
      { t: "≈ AED 1,400 captured", c: GREEN_HEX, s: 28 },
    ],
  },
];

/** Route waypoints: A → core → B → core → C → core (then wraps to A). */
const ROUTE_VERBS: Record<number, string> = { 0: "answer", 2: "book", 4: "sell" };

function monoFamily(): string {
  try {
    const token = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-mono")
      .trim();
    return token ? `${token}, ui-monospace, monospace` : "monospace";
  } catch {
    return "monospace";
  }
}

/** Bake the SVG polygons: center, flip Y (SVG y-down → GL y-up), scale so
 *  the mark stands ≈2.19 units tall (spec ×1.25). */
function buildMarkShapes(): THREE.Shape[] {
  const raw = MARK_PATHS.map((d) => {
    const nums = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      pts.push({ x: nums[i], y: nums[i + 1] });
    }
    return pts;
  });
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pts of raw) {
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
  }
  const scale = 2.19 / Math.max(1e-6, maxY - minY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return raw.map((pts) => {
    const shape = new THREE.Shape();
    pts.forEach((p, i) => {
      const x = (p.x - cx) * scale;
      const y = (cy - p.y) * scale; // flip Y
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();
    return shape;
  });
}

/** 512×288 card texture — paper bg, 1px ink border (2px at this res),
 *  mono ≥22px, green accents. */
function drawCardTexture(
  ctx: CanvasRenderingContext2D,
  lines: CardLine[],
  family: string,
): void {
  const w = 512;
  const h = 288;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
  ctx.fillStyle = GREEN_HEX;
  ctx.beginPath();
  ctx.arc(w - 30, 30, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.textBaseline = "alphabetic";
  let y = lines.length >= 3 ? 80 : 108;
  for (const line of lines) {
    ctx.font = `600 ${line.s}px ${family}`;
    ctx.fillStyle = line.c;
    ctx.fillText(line.t, 30, y);
    y += line.s >= 26 ? 46 : 40;
  }
}

function makeSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function LiveScene({
  onLive,
  onDegrade,
}: {
  onLive: () => void;
  onDegrade: () => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onLive, onDegrade });
  useEffect(() => {
    callbacks.current = { onLive, onDegrade };
  }, [onLive, onDegrade]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanupExtra: (() => void) | null = null;

    // ---- renderer (context loss / no WebGL → poster path, never blank)
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      callbacks.current.onDegrade();
      return;
    }
    if (disposed) {
      renderer.dispose();
      return;
    }
    renderer.setClearAlpha(0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.domElement.style.cssText =
      "width:100%;height:100%;display:block;";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0.4, 6.2);
    camera.lookAt(0, 0, 0);

    // ---- lights (no shadow maps; green rim degraded under EMA pressure)
    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(3, 4, 5);
    const rim = new THREE.DirectionalLight(GREEN, 0.55);
    rim.position.set(-2.5, 1.5, -3);
    scene.add(ambient, key, rim);

    // ---- root group (pointer parallax — never the camera)
    const root = new THREE.Group();
    scene.add(root);

    // ---- core: extruded mark, ink lids + green walls
    const markGeo = new THREE.ExtrudeGeometry(buildMarkShapes(), {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.025,
      bevelSegments: 2,
      curveSegments: 2,
    });
    markGeo.translate(0, 0, -0.17);
    const inkMat = new THREE.MeshStandardMaterial({
      color: INK,
      roughness: 0.5,
      metalness: 0.05,
    });
    const greenMat = new THREE.MeshStandardMaterial({
      color: GREEN,
      roughness: 0.45,
      metalness: 0.05,
    });
    const core = new THREE.Mesh(markGeo, [inkMat, greenMat]);
    const coreGroup = new THREE.Group();
    coreGroup.add(core);
    coreGroup.rotation.y = -0.18;
    root.add(coreGroup);

    // ---- cards: shared plane geometry, bespoke CanvasTextures
    const cardGeo = new THREE.PlaneGeometry(1.955, 1.0925);
    const family = monoFamily();
    const cardMeshes: THREE.Mesh[] = [];
    const cardBaseRotY: number[] = [];
    const cardTextures: THREE.CanvasTexture[] = [];
    const drawFns: Array<() => void> = [];
    for (const def of CARDS) {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 288;
      const ctx = canvas.getContext("2d")!;
      const draw = () => drawCardTexture(ctx, def.lines, family);
      draw();
      drawFns.push(draw);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(
        4,
        renderer.capabilities.getMaxAnisotropy(),
      );
      // UI cards keep their paper/ink contrast independent of scene lighting.
      // The two right-hand cards sit in front of the mark so their copy is not
      // obscured; the left card stays behind, preserving the mark's silhouette.
      const foreground = def.verb !== "answer";
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.DoubleSide,
        toneMapped: false,
        depthTest: !foreground,
        depthWrite: !foreground,
      });
      const mesh = new THREE.Mesh(cardGeo, material);
      if (foreground) mesh.renderOrder = 10;
      mesh.position.set(...def.pos);
      mesh.rotation.y = def.rotY;
      root.add(mesh);
      cardMeshes.push(mesh);
      cardBaseRotY.push(def.rotY);
      cardTextures.push(texture);
    }
    // Webfonts may land after the first paint — redraw once ready.
    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (disposed) return;
          for (const draw of drawFns) draw();
          for (const texture of cardTextures) texture.needsUpdate = true;
        })
        .catch(() => {});
    }

    // ---- connectors: quadratic curves card → core, green-soft tubes
    const tubeMaterials: THREE.MeshBasicMaterial[] = [];
    for (const def of CARDS) {
      const card = new THREE.Vector3(...def.pos);
      const start = card.clone().multiplyScalar(0.74);
      const end = card.clone().normalize().multiplyScalar(1.02);
      const mid = start.clone().lerp(end, 0.5);
      mid.y += 0.14;
      mid.z -= 0.08;
      const curve = new THREE.QuadraticBezierCurve3(start, end, mid);
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.008, 6, false);
      const material = new THREE.MeshBasicMaterial({ color: GREEN_SOFT });
      tubeMaterials.push(material);
      root.add(new THREE.Mesh(tubeGeo, material));
    }

    // ---- pulse: r0.035 sphere riding A→core→B→core→C→core ≈7s
    const pulseGeo = new THREE.SphereGeometry(0.035, 16, 12);
    // Draw the moving signal above the foreground UI cards at arrivals.
    const pulseMat = new THREE.MeshBasicMaterial({
      color: GREEN,
      depthTest: false,
      depthWrite: false,
    });
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    pulse.renderOrder = 20;
    root.add(pulse);
    // A second, independent dot orbits the R; reuse the pulse geometry and
    // material so the extra motion does not add another shader or texture.
    const orbit = new THREE.Mesh(pulseGeo, pulseMat);
    orbit.scale.setScalar(1.3);
    orbit.renderOrder = 21;
    root.add(orbit);
    const route: THREE.Vector3[] = [
      new THREE.Vector3(...CARDS[0].pos),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(...CARDS[1].pos),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(...CARDS[2].pos),
      new THREE.Vector3(0, 0, 0),
    ];
    const SEG_SECONDS = 7 / 6;
    let segIndex = 0;
    let segT = 0;
    pulse.position.copy(route[0]);
    // The pulse STARTS on card A — that counts as its first arrival, so the
    // answer verb fires with the first frame (later arrivals dispatch below).
    let firstArrivalDone = false;

    // ---- particles: ONE Points cloud, ≤140, drift toward core + wrap
    const PARTICLE_COUNT = 140;
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const ink = new THREE.Color(INK);
    const green = new THREE.Color(GREEN);
    const spawnParticle = (i: number) => {
      const theta = Math.random() * Math.PI * 2;
      const u = Math.random() * 2 - 1;
      const r = 2.4 + Math.random() * 0.8;
      const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));
      positions[i * 3] = Math.cos(theta) * sinPhi * r;
      positions[i * 3 + 1] = u * r * 0.55;
      positions[i * 3 + 2] = Math.sin(theta) * sinPhi * r;
      const tint = i % 3 === 0 ? green : ink;
      colors[i * 3] = tint.r;
      colors[i * 3 + 1] = tint.g;
      colors[i * 3 + 2] = tint.b;
    };
    for (let i = 0; i < PARTICLE_COUNT; i++) spawnParticle(i);
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const sprite = makeSpriteTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.045,
      map: sprite,
      transparent: true,
      opacity: 0.22,
      vertexColors: true,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const points = new THREE.Points(particleGeo, particleMat);
    root.add(points);

    // ---- independently controlled automatic motion and deliberate reactions
    const stage = host.closest<HTMLElement>("[data-hero-stage]") ?? host;
    const raycaster = new THREE.Raycaster();
    const raycastTargets: THREE.Object3D[] = [core, ...cardMeshes];
    let pointerX = 0;
    let pointerY = 0;
    let pointerInside = false;
    let hovered = -1;
    let markHovered = false;
    let inView = true;
    let covered = host.closest<HTMLElement>('section[aria-label="Introduction"]')?.dataset.heroCovered === "true";
    let userPaused = stage.dataset.heroMotionPaused === "true";
    let interactionHold = stage.dataset.heroInteractionHold === "true";
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pageVisible = !document.hidden;
    let rafId = 0;
    let last = 0;
    let elapsed = 0;
    let turnStarted: number | null = null;
    let baseRotY = coreGroup.rotation.y;
    let scrollKick = 0;
    let previousScroll = window.scrollY;
    let previousScrollTime = performance.now();
    let firstFrame = true;
    let liveFired = false;
    let degradeFired = false;

    // EMA auto-degrade is measured only during automatic animation, never
    // across an intentional pause or a background-tab interval.
    let ema = 16.7;
    let slow22 = 0;
    let slow26 = 0;
    let rimDropped = false;
    const eligible = () => inView && pageVisible && !covered && !motionPreference.matches;
    const automatic = () => eligible() && !userPaused && !interactionHold && turnStarted === null;
    const dispatchVerb = (verb: string) => {
      window.dispatchEvent(new CustomEvent<string>("hero:verb", { detail: verb }));
    };

    const updateHits = () => {
      let nextCard = -1;
      let nextMark = false;
      if (pointerInside && eligible()) {
        _rayNdc.set(pointerX, pointerY);
        camera.updateMatrixWorld();
        scene.updateMatrixWorld(true);
        raycaster.setFromCamera(_rayNdc, camera);
        const hits = raycaster.intersectObjects(raycastTargets, false);
        const hitMark = hits.some((hit) => hit.object === core);
        // These two cards are rendered over the R regardless of depth.
        const foregroundCard = hits.some((hit) => hit.object === cardMeshes[1] || hit.object === cardMeshes[2]);
        nextMark = hitMark && !foregroundCard;
        if (!nextMark) {
          const cardHit = hits.find((hit) => cardMeshes.includes(hit.object as THREE.Mesh));
          if (cardHit) nextCard = cardMeshes.indexOf(cardHit.object as THREE.Mesh);
        }
      }
      if (nextCard !== hovered && nextCard >= 0) dispatchVerb(CARDS[nextCard].verb);
      hovered = nextCard;
      markHovered = nextMark;
      stage.style.cursor = markHovered ? "pointer" : "";
      coreGroup.scale.setScalar(markHovered ? 1.03 : 1);
      greenMat.emissive.setHex(markHovered ? GREEN : 0x000000);
      greenMat.emissiveIntensity = markHovered ? 0.25 : 0;
      tubeMaterials.forEach((material, index) => material.color.setHex(markHovered || hovered === index ? GREEN : GREEN_SOFT));
    };
    const positionPointer = (x: number, y: number) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = Math.max(-1, Math.min(1, ((x - rect.left) / rect.width) * 2 - 1));
      pointerY = Math.max(-1, Math.min(1, -(((y - rect.top) / rect.height) * 2 - 1)));
      pointerInside = true;
      updateHits();
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || !eligible()) return;
      const frameMs = Math.max(1, now - last);
      last = now;
      const delta = Math.min(0.05, frameMs / 1000);
      const moving = automatic();
      if (moving) {
        elapsed += delta;
        ema += (frameMs - ema) * 0.05;
        if (ema > 22) slow22++;
        else slow22 = 0;
        if (slow22 >= 60 && !rimDropped) {
          rimDropped = true;
          renderer.setPixelRatio(1);
          rim.visible = false;
        }
        if (ema > 26) slow26++;
        else slow26 = Math.max(0, slow26 - 1);
        if (slow26 >= 60 && !degradeFired) {
          degradeFired = true;
          callbacks.current.onDegrade();
          return;
        }

        orbit.position.set(Math.cos(elapsed * 0.62) * 1.52, Math.sin(elapsed * 0.62) * 1.3, 0.4);
        segT += delta / SEG_SECONDS;
        while (segT >= 1) {
          segT -= 1;
          segIndex = (segIndex + 1) % route.length;
          const verb = ROUTE_VERBS[segIndex];
          if (verb) dispatchVerb(verb);
        }
        const from = route[segIndex];
        const to = route[(segIndex + 1) % route.length];
        const t = segT * segT * (3 - 2 * segT);
        pulse.position.copy(_v1.copy(from).lerp(to, t));

        const arr = particleGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const ix = i * 3;
          _v1.set(arr[ix], arr[ix + 1], arr[ix + 2]);
          const len = _v1.length();
          if (len < 0.55 || len > 3.6) { spawnParticle(i); continue; }
          _v2.copy(_v1).multiplyScalar(-1 / len);
          _v1.addScaledVector(_v2, 0.05 * delta);
          arr[ix] = _v1.x;
          arr[ix + 1] = _v1.y;
          arr[ix + 2] = _v1.z;
        }
        particleGeo.attributes.position.needsUpdate = true;
        scrollKick *= Math.exp(-delta * 4);
      }

      // While held/paused, a pointer change paints one frame, rather than
      // advancing the cloud, cards, orbit or route. A deliberate turn is its
      // own bounded animation and never changes the persistent pause state.
      const damp = moving ? 1 - Math.exp(-delta * 6) : 1;
      const coreX = pointerInside ? pointerX * 0.12 : 0;
      const coreY = pointerInside ? pointerY * 0.08 : 0;
      coreGroup.position.x += (coreX - coreGroup.position.x) * damp;
      coreGroup.position.y += (coreY - coreGroup.position.y) * damp;
      const targetRotY = -0.18 + Math.sin(elapsed * 0.6) * 0.06 + (pointerInside ? pointerX * 0.14 : 0) + scrollKick;
      baseRotY += (targetRotY - baseRotY) * damp;
      let turn = 0;
      if (turnStarted !== null) {
        const progress = Math.min(1, Math.max(0, (now - turnStarted) / 900));
        turn = Math.PI * 2 * (progress * progress * (3 - 2 * progress));
        if (progress === 1) { turnStarted = null; turn = 0; }
      }
      coreGroup.rotation.y = baseRotY + turn;
      const coreRotX = pointerInside ? -pointerY * 0.1 : 0;
      coreGroup.rotation.x += (coreRotX - coreGroup.rotation.x) * damp;
      const targetRootY = pointerInside ? pointerX * 0.12 : 0;
      const targetRootX = pointerInside ? -pointerY * 0.06 : 0;
      root.rotation.y += (targetRootY - root.rotation.y) * damp;
      root.rotation.x += (targetRootX - root.rotation.x) * damp;

      const tilt = (Math.PI / 180) * 3;
      for (let i = 0; i < cardMeshes.length; i++) {
        const mesh = cardMeshes[i];
        if (moving) {
          const phase = elapsed * (0.82 + i * 0.08) + i * 2.1;
          mesh.position.y = CARDS[i].pos[1] + Math.sin(phase) * 0.06;
          mesh.position.x = CARDS[i].pos[0] + Math.cos(phase) * 0.018;
          mesh.rotation.z = Math.sin(phase * 0.8) * 0.012;
        }
        const targetX = hovered === i ? -pointerY * tilt : 0;
        const targetY = cardBaseRotY[i] + (hovered === i ? pointerX * tilt : 0);
        mesh.rotation.x += (targetX - mesh.rotation.x) * damp;
        mesh.rotation.y += (targetY - mesh.rotation.y) * damp;
      }
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        if (!liveFired) { liveFired = true; callbacks.current.onLive(); }
      }
      if (moving && !firstArrivalDone) {
        firstArrivalDone = true;
        dispatchVerb(ROUTE_VERBS[0]);
      }
      if (automatic() || turnStarted !== null) rafId = requestAnimationFrame(tick);
    };
    const requestFrame = () => {
      if (!rafId && !disposed && eligible()) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    const syncRun = () => {
      if (!eligible()) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        return;
      }
      if (!automatic() && turnStarted === null && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      // A single paint keeps pointer feedback and a paused first frame usable.
      requestFrame();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!eligible() || event.pointerType === "touch") return;
      if (event.target instanceof Element && event.target.closest("button")) {
        pointerInside = false;
        updateHits();
      } else {
        positionPointer(event.clientX, event.clientY);
      }
      requestFrame();
    };
    const onPointerLeave = () => {
      pointerInside = false;
      updateHits();
      requestFrame();
    };
    const onClick = (event: MouseEvent) => {
      if (!eligible() || (event.target instanceof Element && event.target.closest("button"))) return;
      positionPointer(event.clientX, event.clientY);
      if (markHovered) window.dispatchEvent(new Event("hero:request-activation"));
      requestFrame();
    };
    const onScroll = () => {
      const now = performance.now();
      const current = window.scrollY;
      if (automatic()) {
        const velocity = (current - previousScroll) / Math.max(16, now - previousScrollTime);
        scrollKick = Math.max(-0.12, Math.min(0.12, velocity * 0.04));
        requestFrame();
      }
      previousScroll = current;
      previousScrollTime = now;
    };
    const onVisibility = () => { pageVisible = !document.hidden; syncRun(); };
    const onCovered = (event: Event) => { covered = Boolean((event as CustomEvent<boolean>).detail); syncRun(); };
    const onUserPause = (event: Event) => { userPaused = Boolean((event as CustomEvent<boolean>).detail); syncRun(); };
    const onHold = (event: Event) => { interactionHold = Boolean((event as CustomEvent<boolean>).detail); syncRun(); };
    const onActivate = () => { if (eligible()) { turnStarted = performance.now(); syncRun(); } };
    const onCancel = () => { turnStarted = null; syncRun(); };
    const io = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncRun(); }, { rootMargin: "200px" });
    io.observe(host);
    // Reduced motion temporarily removes the live layer from layout. If the
    // preference flips back quickly, a queued non-intersecting entry can be
    // delivered after it is visible again; re-observe to get fresh geometry.
    const onMotionPreference = () => {
      if (!motionPreference.matches) {
        io.unobserve(host);
        io.takeRecords();
        io.observe(host);
      }
      syncRun();
    };
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);
    stage.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hero:covered", onCovered);
    window.addEventListener("hero:motion-pause", onUserPause);
    window.addEventListener("hero:interaction-hold", onHold);
    window.addEventListener("hero:activate", onActivate);
    window.addEventListener("hero:cancel-activation", onCancel);
    document.addEventListener("visibilitychange", onVisibility);
    motionPreference.addEventListener("change", onMotionPreference);
    syncRun();

    // ---- resize (CSS box is fixed-aspect; keep drawing buffer in sync)
    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (!degradeFired) {
        degradeFired = true;
        callbacks.current.onDegrade();
      }
    };
    renderer.domElement.addEventListener(
      "webglcontextlost",
      onContextLost,
      false,
    );

    cleanupExtra = () => {
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        onContextLost,
        false,
      );
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("hero:covered", onCovered);
      window.removeEventListener("hero:motion-pause", onUserPause);
      window.removeEventListener("hero:interaction-hold", onHold);
      window.removeEventListener("hero:activate", onActivate);
      window.removeEventListener("hero:cancel-activation", onCancel);
      window.removeEventListener("scroll", onScroll);
      motionPreference.removeEventListener("change", onMotionPreference);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      stage.removeEventListener("click", onClick);
      stage.style.cursor = "";
      cleanupExtra?.();

      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material as
          | THREE.Material
          | THREE.Material[]
          | undefined;
        if (Array.isArray(material)) {
          for (const m of material) {
            const mapped = m as THREE.MeshStandardMaterial;
            mapped.map?.dispose();
            m.dispose();
          }
        } else if (material) {
          const mapped = material as THREE.MeshStandardMaterial;
          mapped.map?.dispose();
          material.dispose();
        }
      });
      for (const texture of cardTextures) texture.dispose();
      sprite.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="h-full w-full" />
  );
}
