/* eslint-disable @next/next/no-img-element -- fixed aspect geometry and no
   next/image runtime on the homepage; the gallery enhances these server cards. */
import { Kicker } from "@/components/site/kicker";
import { LinkUnderline } from "@/components/site/link-underline";
import type { HomeWorkItem } from "./work-items";

export function WorkCard({ item }: { item: HomeWorkItem }) {
  return (
    <article className="flex w-[85vw] max-w-[560px] shrink-0 snap-start flex-col gap-4">
      <Kicker>{item.label}</Kicker>
      <h3 className="text-h3 font-bold leading-tight tracking-tight">{item.title}</h3>
      <p className="font-mono text-small text-ink-2">
        {item.facts}
        {item.reviewCaveat ? <><br /><span>{item.reviewCaveat}</span></> : null}
      </p>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-line bg-paper-2">
        <img
          src={item.image}
          alt={item.title}
          width={1600}
          height={1000}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <LinkUnderline href={item.href} className="self-start text-small">View case study</LinkUnderline>
    </article>
  );
}
