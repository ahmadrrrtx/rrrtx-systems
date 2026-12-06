import { cn } from "@/lib/utils";

/** Inline chevron (home gallery controls) — keeps lucide off the home route. */
export function Chevron({
  direction = "left",
  className,
}: {
  direction?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      style={direction === "right" ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}
