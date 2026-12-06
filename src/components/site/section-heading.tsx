import { cn } from "@/lib/utils";

const SIZES = {
  display: "text-display",
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
} as const;

type HeadingTag = "h1" | "h2" | "h3";

/** Section headings sized by the type-scale tokens (display / h1 / h2 / h3). */
export function SectionHeading({
  as: Tag = "h2",
  size,
  className,
  ...props
}: {
  as?: HeadingTag;
  size?: keyof typeof SIZES;
} & React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <Tag
      className={cn(
        "text-balance font-extrabold",
        SIZES[size ?? (Tag === "h1" ? "h1" : Tag === "h3" ? "h3" : "h2")],
        className,
      )}
      {...props}
    />
  );
}
