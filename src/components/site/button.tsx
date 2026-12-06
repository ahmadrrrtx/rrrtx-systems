import Link from "next/link";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary:
    "bg-green text-paper hover:brightness-110 active:brightness-95",
  ghost:
    "border border-line bg-transparent text-ink hover:border-ink",
  "on-ink":
    "bg-paper text-ink hover:brightness-95 active:brightness-90",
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
    "transition-[transform,filter,border-color] duration-200 ease-[var(--ease-brand)]",
    "hover:-translate-y-0.5 active:translate-y-0",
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
