import { cn } from "@/lib/utils";

/** Flat card: 1px --line border, 8px radius, hover border → ink. */
export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-md border border-line bg-paper p-6",
        "transition-colors duration-200 ease-[var(--ease-brand)] hover:border-ink",
        className,
      )}
      {...props}
    />
  );
}
