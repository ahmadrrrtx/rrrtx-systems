import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Case media (plan §6 priority: live screenshot → CSS mockup → abstract):
 * a 16:9 framed capture, LCP-priority on case pages. All four current assets
 * are Playwright captures of the live demos (the Make.com case is a CSS
 * mockup of the scenario — LinkedIn logged-out serves an auth wall).
 */
export function CaseMedia({
  src,
  alt,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) return null;
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-md border border-line bg-paper-2",
        className,
      )}
    >
      <div className="relative aspect-[16/9] w-full">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(min-width: 1160px) 1112px, 100vw"
          className="object-cover"
        />
      </div>
    </figure>
  );
}
