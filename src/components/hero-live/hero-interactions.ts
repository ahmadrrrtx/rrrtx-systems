"use client";

/**
 * Small, post-paint interaction layer shared by the live scene and the
 * approved layered poster. Automatic motion, temporary pointer holds and a
 * deliberate activation are separate states; no React work runs per frame.
 */
export function mountHeroInteractions(root: HTMLElement): () => void {
  const outline = root.parentElement?.querySelector<HTMLElement>("[data-hero-outline]");
  const dots = root.querySelector<HTMLElement>(".hero-ambient-dots");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine = window.matchMedia("(pointer: fine)");
  const connection = (navigator as Navigator & {
    connection?: EventTarget & { saveData?: boolean };
  }).connection;
  const timers = new Set<number>();
  let inView = true;
  let covered = root.closest<HTMLElement>('section[aria-label="Introduction"]')?.dataset.heroCovered === "true";
  let hover = fine.matches && root.matches(":hover");
  let press: number | null = null;
  let held = false;
  let paused = root.dataset.heroMotionPaused === "true";
  let pointerX = 0;
  let pointerY = 0;
  let scrollY = 0;
  let frame = 0;
  let lastActivation = -Infinity;

  const disabled = () => reduced.matches || Boolean(connection?.saveData);
  const eligible = () => inView && !covered && !document.hidden && !disabled();
  const clamp = (value: number) => Math.max(-10, Math.min(10, value));
  const drawOutline = () => {
    frame = 0;
    if (!outline) return;
    outline.style.setProperty("--hero-outline-x", `${pointerX.toFixed(2)}px`);
    outline.style.setProperty("--hero-outline-y", `${pointerY.toFixed(2)}px`);
    outline.style.setProperty("--hero-outline-scroll", `${scrollY.toFixed(2)}px`);
  };
  const scheduleOutline = () => {
    if (!frame) frame = window.requestAnimationFrame(drawOutline);
  };
  const resetOutline = () => {
    pointerX = 0;
    pointerY = 0;
    scrollY = 0;
    scheduleOutline();
  };
  const syncHold = () => {
    const next = eligible() && (hover || press !== null);
    if (next === held) return;
    held = next;
    if (held) root.dataset.heroInteractionHold = "true";
    else delete root.dataset.heroInteractionHold;
    window.dispatchEvent(new CustomEvent("hero:interaction-hold", { detail: held }));
  };
  const syncIdle = () => {
    const idle = !inView || covered || document.hidden;
    dots?.classList.toggle("is-paused", idle);
    root.classList.toggle("is-motion-idle", idle);
    syncHold();
  };
  const cancelActivation = () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();
    if (root.dataset.heroActivating) {
      delete root.dataset.heroActivating;
      window.dispatchEvent(new Event("hero:cancel-activation"));
    }
  };
  const later = (fn: () => void, delay: number) => {
    const timer = window.setTimeout(() => { timers.delete(timer); fn(); }, delay);
    timers.add(timer);
  };
  const activate = () => {
    const now = performance.now();
    if (!eligible() || !root.querySelector(".hero-scene-layer.is-live, [data-hero-fallback-layers]") || now - lastActivation < 1200) return;
    lastActivation = now;
    root.dataset.heroActivating = "true";
    window.dispatchEvent(new Event("hero:activate"));
    const verb = (detail: string) => window.dispatchEvent(new CustomEvent("hero:verb", { detail }));
    verb("answer");
    later(() => verb("book"), 300);
    later(() => verb("sell"), 600);
    later(() => { delete root.dataset.heroActivating; }, 900);
  };

  const onEnter = (event: PointerEvent) => {
    if (event.pointerType !== "touch" && fine.matches) hover = true;
    syncHold();
  };
  const onMove = (event: PointerEvent) => {
    if (!eligible() || event.pointerType === "touch" || !fine.matches) return;
    const rect = root.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX = clamp(((event.clientX - rect.left) / rect.width * 2 - 1) * 10);
    pointerY = clamp(((event.clientY - rect.top) / rect.height * 2 - 1) * 10);
    scheduleOutline();
  };
  const onLeave = () => {
    hover = false;
    pointerX = 0;
    pointerY = 0;
    scheduleOutline();
    syncHold();
  };
  const onDown = (event: PointerEvent) => { press = event.pointerId; syncHold(); };
  const onUp = (event: PointerEvent) => {
    if (press === event.pointerId) { press = null; syncHold(); }
  };
  const onBlur = () => { hover = false; press = null; syncHold(); };
  const onScroll = () => {
    if (!eligible() || paused) return;
    scrollY = clamp(-window.scrollY * 0.025);
    scheduleOutline();
  };
  const onPause = (event: Event) => {
    paused = Boolean((event as CustomEvent<boolean>).detail);
  };
  const onCovered = (event: Event) => {
    covered = Boolean((event as CustomEvent<boolean>).detail);
    if (covered) cancelActivation();
    syncIdle();
  };
  const onEnvironment = () => {
    if (!eligible()) {
      cancelActivation();
      if (disabled()) resetOutline();
      if (document.hidden) { hover = false; press = null; }
    } else if (fine.matches) {
      hover = root.matches(":hover");
    }
    syncIdle();
  };

  // The mobile/coarse path has no WebGL. Map a deliberate tap to the R's
  // actual contained-image bounds; card taps and the control remain separate.
  const onFallbackClick = (event: MouseEvent) => {
    if (!root.querySelector("[data-hero-fallback-layers]") ||
        (event.target instanceof Element && event.target.closest("button"))) return;
    const rect = root.getBoundingClientRect();
    const width = Math.min(rect.width, rect.height * 958 / 720);
    const height = width * 720 / 958;
    if (!width || !height) return;
    const x = (event.clientX - rect.left - (rect.width - width) / 2) / width;
    const y = (event.clientY - rect.top - (rect.height - height) / 2) / height;
    if (x >= 0.24 && x <= 0.77 && y >= 0.21 && y <= 0.79) activate();
  };

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) cancelActivation();
    syncIdle();
  }, { rootMargin: "200px" });
  root.dataset.heroAmbientReady = "true";
  observer.observe(root);
  root.addEventListener("pointerenter", onEnter);
  root.addEventListener("pointermove", onMove, { passive: true });
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("click", onFallbackClick);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("blur", onBlur);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hero:motion-pause", onPause);
  window.addEventListener("hero:covered", onCovered);
  window.addEventListener("hero:request-activation", activate);
  document.addEventListener("visibilitychange", onEnvironment);
  reduced.addEventListener("change", onEnvironment);
  fine.addEventListener("change", onEnvironment);
  connection?.addEventListener?.("change", onEnvironment);
  syncIdle();
  onScroll();

  return () => {
    observer.disconnect();
    cancelActivation();
    root.removeEventListener("pointerenter", onEnter);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("click", onFallbackClick);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("blur", onBlur);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("hero:motion-pause", onPause);
    window.removeEventListener("hero:covered", onCovered);
    window.removeEventListener("hero:request-activation", activate);
    document.removeEventListener("visibilitychange", onEnvironment);
    reduced.removeEventListener("change", onEnvironment);
    fine.removeEventListener("change", onEnvironment);
    connection?.removeEventListener?.("change", onEnvironment);
    if (frame) window.cancelAnimationFrame(frame);
    outline?.style.removeProperty("--hero-outline-x");
    outline?.style.removeProperty("--hero-outline-y");
    outline?.style.removeProperty("--hero-outline-scroll");
    dots?.classList.remove("is-paused");
    root.classList.remove("is-motion-idle");
    delete root.dataset.heroAmbientReady;
    delete root.dataset.heroInteractionHold;
    if (held) window.dispatchEvent(new CustomEvent("hero:interaction-hold", { detail: false }));
  };
}
