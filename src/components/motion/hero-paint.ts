"use client";

/**
 * Keep nonessential motion work off the homepage's critical paint. The hero
 * is server-rendered; its short CSS entrances and local fonts should finish
 * before a large motion or 3D chunk competes for the main thread. On other
 * routes there is no hero to wait for. A bounded fallback prevents a broken
 * font or animation from keeping progressive enhancement disabled forever.
 */
export function waitForHeroPaint(): Promise<void> {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return Promise.resolve();
  }
  const hero = document.querySelector('section[aria-label="Introduction"]');
  if (!hero) return Promise.resolve();

  const critical = hero.querySelectorAll(".hero-line, .hero-fade-2");
  const animations = Array.from(critical).flatMap((element) =>
    typeof element.getAnimations === "function" ? element.getAnimations() : [],
  );

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(fallback);
      // Allow the final text styles to actually paint before loading chunks.
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
    };
    const fallback = window.setTimeout(finish, 3000);
    void Promise.allSettled([
      ...animations.map((animation) => animation.finished),
      document.fonts?.ready ?? Promise.resolve(),
    ]).then(finish);
  });
}
