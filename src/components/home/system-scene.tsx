"use client";

import { useEffect, useRef, useState } from "react";

/**
 * P7 hero — "System Core" live 3D (docs/RESEARCH-visual-2026-12.md §5).
 *
 * The locked headline "Systems that answer, book, and sell." made literal:
 * three input primitives feed through thin tubes into an ink-metal ring with
 * a pulsing green heart, then branch to three outputs (one green = the
 * outcome). The composition owns the right 52% of the hero, full-bleed; the
 * type stack stays on empty paper at the left.
 *
 * Engineering contract (research §5.4):
 *  - Poster first: an inline SVG blueprint paints with the HTML (not an LCP
 *    candidate); the canvas crossfades in only after its first frame.
 *  - three.js is dynamically imported after the first scroll/key/pointer/
 *    touch, or a 1.2 s fallback — never on the critical path. LCP stays on
 *    the server-rendered headline.
 *  - Reduced motion → one static frame, no loop, no parallax.
 *  - No WebGL / import failure → the poster stays (a designed state).
 *  - Pause off-screen (IntersectionObserver) + tab hidden; full dispose on
 *    unmount; DPR ≤ 2; ACES tone mapping; one key + one fill + hemisphere +
 *    code-only RoomEnvironment (no HDR file).
 *  - Mobile (< lg) never boots — the clean type hero ships instead.
 *  - Canvas + poster are aria-hidden decoration; copy lives in the DOM.
 *
 * `three` may only ever appear in this file, and only via dynamic
 * import()/import-types — enforced by tests/home-motion-guard.test.ts
 * (no static three import anywhere in the home path) and
 * tests/p7-visual-guard.test.ts (scene contract below).
 */

const INTENT_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown", "scroll"] as const;
const BOOT_FALLBACK_MS = 1200;
const MIN_WIDTH = 1024; // lg — below this the host is display:none
const CAM_Z = 7.4;
const FOV = 38;
const SPAN_X = 5.6; // natural group width (inputs −2.6 … outputs +3.0)
const CENTER_X = 0.2; // group geometric center
const RING_TILT = 0.58; // ring lean — enough to read the torus in 3D

/** Inline blueprint poster — same topology as the 3D scene, drafting style. */
function PosterBlueprint({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 640"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* inputs — outlined primitives (raw plans) */}
      <circle cx="120" cy="160" r="30" stroke="#2A2D2A" strokeWidth="2.5" />
      <rect x="90" y="290" width="60" height="60" stroke="#2A2D2A" strokeWidth="2.5" />
      <path
        d="M120 418 L153 478 L87 478 Z"
        stroke="#2A2D2A"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* feeds into the core */}
      <path d="M150 160 C 230 160, 252 258, 290 300" stroke="#2A2D2A" strokeWidth="1.75" />
      <path d="M150 320 C 218 320, 240 320, 288 320" stroke="#2A2D2A" strokeWidth="1.75" />
      <path d="M150 464 C 230 464, 252 382, 290 342" stroke="#2A2D2A" strokeWidth="1.75" />
      {/* core node */}
      <rect
        x="288"
        y="278"
        width="84"
        height="84"
        rx="14"
        stroke="#101210"
        strokeWidth="3"
        fill="#FAF9F7"
      />
      <circle cx="330" cy="320" r="16" fill="#0B7A55" />
      {/* branch to outcomes */}
      <path d="M372 300 C 424 262, 452 182, 502 162" stroke="#2A2D2A" strokeWidth="1.75" />
      <path d="M372 320 C 430 320, 462 320, 506 320" stroke="#2A2D2A" strokeWidth="1.75" />
      <path d="M372 340 C 424 378, 452 448, 502 468" stroke="#2A2D2A" strokeWidth="1.75" />
      {/* outputs — built objects; one green = the outcome */}
      <circle cx="532" cy="156" r="26" fill="#101210" />
      <circle cx="537" cy="320" r="28" fill="#0B7A55" />
      <circle cx="532" cy="476" r="26" fill="#101210" />
    </svg>
  );
}

export function SystemScene() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    if (window.innerWidth < MIN_WIDTH) return; // mobile: clean type hero by design

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let booted = false;
    let detachIntent: (() => void) | undefined;
    let teardown: (() => void) | undefined;

    const boot = async () => {
      if (disposed || booted) return;
      booted = true;
      detachIntent?.();
      try {
        const THREE = await import("three");
        const { RoomEnvironment } = await import(
          "three/examples/jsm/environments/RoomEnvironment.js"
        );
        if (disposed) return;

        const width = host.clientWidth;
        const height = host.clientHeight;
        if (!width || !height) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(FOV, width / height, 0.1, 100);
        camera.position.set(0, 0.25, CAM_Z);
        camera.lookAt(0, 0, 0);

        // Code-only studio environment (no HDR file to ship).
        const pmrem = new THREE.PMREMGenerator(renderer);
        const room = new RoomEnvironment();
        const envTex = pmrem.fromScene(room, 0.04).texture;
        scene.environment = envTex;

        // One key, one fill, one hemisphere — the environment does the rest.
        const key = new THREE.DirectionalLight(0xffffff, 2.2);
        key.position.set(4, 6, 5);
        const fill = new THREE.DirectionalLight(0xffffff, 0.6);
        fill.position.set(-5, 1, 3);
        const hemi = new THREE.HemisphereLight(0xffffff, 0xf2f1ed, 0.5);
        scene.add(key, fill, hemi);

        const inkMetal = new THREE.MeshStandardMaterial({
          color: 0x101210,
          metalness: 0.8,
          roughness: 0.38,
          envMapIntensity: 0.9,
        });
        const paperMat = new THREE.MeshStandardMaterial({
          color: 0xdedbd3,
          metalness: 0,
          roughness: 0.52,
          envMapIntensity: 0.65,
        });
        const greenMat = new THREE.MeshStandardMaterial({
          color: 0x0b7a55,
          metalness: 0.35,
          roughness: 0.35,
          emissive: 0x0b7a55,
          emissiveIntensity: 0.45,
          envMapIntensity: 0.7,
        });
        const tubeMat = new THREE.MeshStandardMaterial({
          color: 0x2a2d2a,
          metalness: 0.35,
          roughness: 0.55,
          envMapIntensity: 0.6,
        });

        const rig = new THREE.Group(); // fit + float
        const core = new THREE.Group(); // parallax + drift
        rig.add(core);
        scene.add(rig);

        // The system: ink-metal ring + pulsing green heart + its own light.
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.075, 24, 140), inkMetal);
        ring.rotation.x = RING_TILT;
        core.add(ring);
        const heart = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), greenMat);
        core.add(heart);
        const heartLight = new THREE.PointLight(0x0b7a55, 2.4, 4.5, 2);
        core.add(heartLight);

        // Inputs — paper primitives (the Fig. 01 glyphs: sphere/cube/tetra).
        const sphereIn = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 40), paperMat);
        sphereIn.position.set(-2.3, 1.5, 0.15);
        const boxIn = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), paperMat);
        boxIn.position.set(-2.45, 0, -0.15);
        const tetIn = new THREE.Mesh(new THREE.TetrahedronGeometry(0.46), paperMat);
        tetIn.position.set(-2.3, -1.5, 0.1);
        // Drafting edges on the hard primitives — the blueprint poster's
        // language carried into the 3D (tumble with their host mesh).
        const edgeMat = new THREE.LineBasicMaterial({ color: 0x101210 });
        boxIn.add(new THREE.LineSegments(new THREE.EdgesGeometry(boxIn.geometry), edgeMat));
        tetIn.add(new THREE.LineSegments(new THREE.EdgesGeometry(tetIn.geometry), edgeMat));
        core.add(sphereIn, boxIn, tetIn);
        const inputs: Array<{ mesh: import("three").Mesh; phase: number }> = [
          { mesh: sphereIn, phase: 0 },
          { mesh: boxIn, phase: 2.1 },
          { mesh: tetIn, phase: 4.2 },
        ];

        // Outputs — built objects; the middle one is the green outcome.
        const outA = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 32), inkMetal);
        outA.position.set(2.35, 1.5, 0.1);
        const outB = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 32), greenMat);
        outB.position.set(2.55, 0, -0.1);
        const outC = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 32), inkMetal);
        outC.position.set(2.35, -1.5, 0.15);
        core.add(outA, outB, outC);
        const outputs: Array<{ mesh: import("three").Mesh; phase: number }> = [
          { mesh: outA, phase: 1.1 },
          { mesh: outB, phase: 3.3 },
          { mesh: outC, phase: 5.4 },
        ];

        // Tubes: input → ring rim, ring rim → output. Rim points lie on the
        // tilted torus circle, so the spinning ring stays under every joint.
        core.updateMatrixWorld(true);
        const axisX = new THREE.Vector3(1, 0, 0);
        const rim = (theta: number): import("three").Vector3 =>
          new THREE.Vector3(Math.cos(theta) * 1.15, Math.sin(theta) * 1.15, 0).applyAxisAngle(
            axisX,
            RING_TILT,
          );
        const addTube = (from: import("three").Vector3, to: import("three").Vector3) => {
          const mid = from.clone().lerp(to, 0.5);
          mid.y *= 0.6;
          mid.z += 0.15;
          const curve = new THREE.CatmullRomCurve3([from.clone(), mid, to.clone()]);
          core.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.028, 8, false), tubeMat));
        };
        addTube(sphereIn.position, rim(Math.PI * (2 / 3)));
        addTube(boxIn.position, rim(Math.PI));
        addTube(tetIn.position, rim(Math.PI * (4 / 3)));
        addTube(rim(Math.PI / 3), outA.position);
        addTube(rim(0), outB.position);
        addTube(rim(-Math.PI / 3), outC.position);

        // Fit the group into the host box (aspect varies widely).
        const fit = () => {
          const aspect = host.clientWidth / Math.max(host.clientHeight, 1);
          const visW = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360) * aspect;
          const scale = Math.min(1, Math.max(0.45, (0.85 * visW) / SPAN_X));
          rig.scale.setScalar(scale);
          rig.position.x = -CENTER_X * scale;
        };
        fit();

        // ---- loop gating: intent parallax, IO, tab visibility ----
        let t = 0;
        let lastNow = performance.now();
        let px = 0;
        let py = 0;
        let tx = 0;
        let ty = 0;
        let running = false;
        let inView = true;
        let raf = 0;

        const onPointer = (e: PointerEvent) => {
          tx = (e.clientX / window.innerWidth - 0.5) * 2;
          ty = (e.clientY / window.innerHeight - 0.5) * 2;
        };
        const finePointer = window.matchMedia("(pointer: fine)").matches;
        if (!reduced && finePointer) {
          window.addEventListener("pointermove", onPointer, { passive: true });
        }

        const frame = () => {
          if (!running) return;
          const now = performance.now();
          const dt = Math.min((now - lastNow) / 1000, 0.1);
          lastNow = now;
          t += dt;
          px += (tx - px) * Math.min(1, dt * 3.5);
          py += (ty - py) * Math.min(1, dt * 3.5);
          core.rotation.y = Math.sin(t * 0.22) * 0.1 + px * 0.16;
          core.rotation.x = Math.sin(t * 0.17) * 0.04 + py * 0.1;
          rig.position.y = Math.sin(t * 0.45) * 0.06;
          ring.rotation.z = t * 0.28;
          heart.scale.setScalar(1 + Math.sin(t * 2.1) * 0.05);
          for (const { mesh, phase } of inputs) {
            mesh.rotation.x = t * 0.22 + phase;
            mesh.rotation.y = t * 0.16 + phase;
          }
          for (const { mesh, phase } of outputs) {
            mesh.scale.setScalar(1 + Math.sin(t * 1.6 + phase) * 0.04);
          }
          renderer.render(scene, camera);
          raf = requestAnimationFrame(frame);
        };
        const start = () => {
          if (running || reduced || disposed || !inView || document.hidden) return;
          running = true;
          lastNow = performance.now();
          raf = requestAnimationFrame(frame);
        };
        const stop = () => {
          running = false;
          cancelAnimationFrame(raf);
        };
        const renderOnce = () => renderer.render(scene, camera);

        const io = new IntersectionObserver(
          ([entry]) => {
            inView = entry ? entry.isIntersecting : true;
            if (inView) start();
            else stop();
          },
          { threshold: 0 },
        );
        io.observe(host);
        const onVisibility = () => {
          if (document.hidden) stop();
          else start();
        };
        document.addEventListener("visibilitychange", onVisibility);

        const ro = new ResizeObserver(() => {
          const w = host.clientWidth;
          const h = host.clientHeight;
          if (!w || !h) return;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          fit();
          if (reduced || !running) renderOnce();
        });
        ro.observe(host);

        // First frame ready → crossfade poster out, canvas in.
        if (reduced) renderOnce();
        else start();
        setLive(true);

        teardown = () => {
          stop();
          io.disconnect();
          ro.disconnect();
          document.removeEventListener("visibilitychange", onVisibility);
          if (finePointer && !reduced) {
            window.removeEventListener("pointermove", onPointer);
          }
          const seenGeo = new Set<import("three").BufferGeometry>();
          const seenMat = new Set<import("three").Material>();
          scene.traverse((obj) => {
            // meshes, line segments, … anything drawable carries geometry
            const drawable = obj as {
              geometry?: import("three").BufferGeometry;
              material?: import("three").Material | import("three").Material[];
            };
            if (!drawable.geometry) return;
            if (!seenGeo.has(drawable.geometry)) {
              seenGeo.add(drawable.geometry);
              drawable.geometry.dispose();
            }
            const mats = Array.isArray(drawable.material)
              ? drawable.material
              : [drawable.material];
            for (const m of mats) {
              if (m && !seenMat.has(m)) {
                seenMat.add(m);
                m.dispose();
              }
            }
          });
          room.dispose();
          envTex.dispose();
          pmrem.dispose();
          renderer.dispose();
        };
      } catch (err) {
        // No WebGL / import failure → the poster stays. Designed state.
        console.warn("[hero3d] static poster fallback:", err);
      }
    };

    if (reduced) {
      void boot();
    } else {
      const onIntent = () => void boot();
      for (const ev of INTENT_EVENTS) {
        window.addEventListener(ev, onIntent, { passive: true });
      }
      const timer = window.setTimeout(onIntent, BOOT_FALLBACK_MS);
      detachIntent = () => {
        for (const ev of INTENT_EVENTS) {
          window.removeEventListener(ev, onIntent);
        }
        window.clearTimeout(timer);
      };
    }

    return () => {
      disposed = true;
      detachIntent?.();
      teardown?.();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] overflow-hidden lg:block"
    >
      <PosterBlueprint
        className={`absolute inset-0 h-full w-full p-10 transition-opacity duration-700 ${
          live ? "opacity-0" : "opacity-100"
        }`}
      />
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 block h-full w-full transition-opacity duration-700 ${
          live ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
