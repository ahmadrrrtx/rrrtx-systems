import { cn } from "@/lib/utils";

type Variant = "light" | "dark" | "mark";

const SRC: Record<Variant, string> = {
  light: "/brand/logo.svg",
  dark: "/brand/logo-dark.svg",
  mark: "/brand/favicon.svg",
};

/**
 * Owner-provided brand assets (docs/brand-src/owner-svg → public/brand).
 * Lockups are 260×64; mark tile is 64×64. Explicit width/height avoids CLS.
 */
export function Logo({
  variant = "light",
  className,
  priority = false,
}: {
  variant?: Variant;
  className?: string;
  priority?: boolean;
}) {
  const isMark = variant === "mark";
  return (
    // eslint-disable-next-line @next/next/no-img-element -- brand SVGs, static assets
    <img
      src={SRC[variant]}
      alt={isMark ? "RRRTX Systems mark" : "RRRTX Systems"}
      width={isMark ? 64 : 260}
      height={isMark ? 64 : 64}
      className={cn(
        isMark ? "h-10 w-10" : "h-8 w-auto md:h-9",
        className,
      )}
      {...(priority ? { loading: "eager" as const, fetchPriority: "high" as const } : { loading: "lazy" as const })}
    />
  );
}
