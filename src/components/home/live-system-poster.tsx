/**
 * Static first-paint / low-motion fallback captured from the approved live
 * scene itself. This replaces the earlier separately animated R artwork;
 * mobile, reduced-motion and unavailable WebGL still get the same design.
 * The stage owns its dimensions, so swapping to WebGL cannot shift layout.
 */
export function LiveSystemPoster() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- local decorative poster; the stage owns its fixed geometry
    <img
      src="/assets/live-system-poster.webp"
      width={958}
      height={720}
      alt=""
      aria-hidden="true"
      decoding="async"
      fetchPriority="low"
      className="h-full w-full object-contain"
      data-live-system-poster
    />
  );
}
