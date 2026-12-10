import Link from "next/link";
import { cn } from "@/lib/utils";

const VARIANTS = {
  // Primary: solid green that deepens slightly and casts a faint green shadow
  // on hover — the "subtle green effect", not a glow or a gradient.
  primary:
    "bg-green text-paper shadow-[0_1px_2px_rgb(16_18_16_/_0.12)] hover:bg-green-deep hover:shadow-[0_0_0_1px_rgb(52_211_153_/_0.28),0_4px_14px_-4px_rgb(11_122_85_/_0.55),0_0_22px_-4px_rgb(52_211_153_/_0.40)] active:bg-green-deep active:shadow-[0_0_0_1px_rgb(52_211_153_/_0.22),0_2px_8px_-4px_rgb(11_122_85_/_0.45)]",
  ghost:
    "border border-line bg-transparent text-ink hover:border-green hover:bg-green-soft/70 hover:text-green hover:shadow-[0_0_18px_-6px_rgb(52_211_153_/_0.55)]",
  "on-ink":
    "bg-paper text-ink hover:bg-green-soft hover:text-green active:bg-green-soft",
} as const;

const SIZES = {
  sm: "h-9 px-4 text-small",
  md: "h-11 px-6 text-[0.9375rem]",
} as const;

type CommonProps = {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  className?: string;
  children: React.ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { href?: undefined };

type ButtonAsLink = CommonProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & { href: string };

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const { variant = "primary", size = "md", className, children, ...dom } = props as CommonProps &
    Record<string, unknown>;

  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-medium",
    "transition-[transform,background-color,border-color,color,box-shadow] duration-300 ease-[var(--ease-brand)]",
    "hover:-translate-y-0.5 active:translate-y-0 motion-reduce:hover:translate-y-0",
    "disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );

  const href = props.href;
  if (href !== undefined) {
    const anchorRest: Record<string, unknown> = { ...dom };
    delete anchorRest.href;
    if (href.startsWith("/")) {
      return (
        <Link href={href} className={classes} {...(anchorRest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} className={classes} {...(anchorRest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...(dom as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
