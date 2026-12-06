import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Inline text link with an underline that turns green on hover.
 * Internal paths go through next/link (client-side routing); external/
 * hash links stay plain anchors — same rule as Button.
 */
export function LinkUnderline({
  className,
  href,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const classes = cn(
    "underline decoration-1 underline-offset-4",
    "decoration-line transition-colors duration-200 hover:decoration-green hover:text-green",
    className,
  );
  if (href.startsWith("/")) {
    return <Link href={href} className={classes} {...props} />;
  }
  return <a href={href} className={classes} {...props} />;
}
