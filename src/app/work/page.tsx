import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SelectedWork } from "@/components/home/selected-work";
import { WorkIndexList } from "@/components/work/work-index-list";
import { getHomeWork } from "@/components/home/work-items";
import { getWorkIndex } from "@/lib/work";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Portfolio & Case Studies",
  description:
    "Selected ecommerce platforms, automation systems, and AI tooling built for growth, clarity, and long-term performance.",
  path: "/work",
});

export default function WorkPage() {
  const items = getWorkIndex();
  const homeItems = getHomeWork();
  return (
    <>
      <SiteHeaderDock />
      <main id="main">
        <section className="border-b border-line pt-32 pb-24">
          <Container>
            <Reveal>
              <h1 className="max-w-[16ch] text-display font-extrabold tracking-[-0.04em]">
                Portfolio &amp; Case Studies
              </h1>
              <p className="mt-5 max-w-[60ch] text-lead text-ink-2">
                Selected ecommerce platforms, automation systems, and AI tooling
                built for growth, clarity, and long-term performance.
              </p>
            </Reveal>
          </Container>
        </section>
        <SelectedWork items={homeItems} />
        <WorkIndexList items={items} />
      </main>
      <SiteFooter />
    </>
  );
}
