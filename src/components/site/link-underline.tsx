import { cn } from "@/lib/utils";

/** Inline text link with an underline that turns green on hover. */
export function LinkUnderline({
  className,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className={cn(
        "underline decoration-1 underline-offset-4",
        "decoration-line transition-colors duration-200 hover:decoration-green hover:text-green",
        className,
      )}
      {...props}
    />
  );
}
