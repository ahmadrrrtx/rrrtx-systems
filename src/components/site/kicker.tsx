import { cn } from "@/lib/utils";

/** Mono 12px uppercase label, +8% tracking, green (brand token). */
export function Kicker({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "block font-mono text-label uppercase tracking-[0.08em] text-green",
        className,
      )}
      {...props}
    />
  );
}
