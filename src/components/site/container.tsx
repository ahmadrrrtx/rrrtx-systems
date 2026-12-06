import { cn } from "@/lib/utils";

/** 1160px container with 24px gutters (brand token). */
export function Container({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1160px] px-6", className)}
      {...props}
    />
  );
}
