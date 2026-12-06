"use client";

import { usePathname } from "next/navigation";

/**
 * 200 ms page fade-in on route change (plan M11). CSS-driven (no JS timing),
 * keyed by pathname so every navigation re-runs the fade. Reduced motion
 * disables the animation in globals.css; content is visible without JS.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
