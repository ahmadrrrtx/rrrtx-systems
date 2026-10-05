import { SectionWrapper } from "./SectionWrapper";
import { SmartImage } from "./SmartImage";
import Link from "next/link";
import { ArrowRight, ExternalLink, Code, TrendingUp } from "lucide-react";

type WorkItem = {
  client: string;
  industry: string;
  title: string;
  description: string;
  image: string;
  link: string;
  tags: string[];
  metrics: string;
};

const defaultProjects: WorkItem[] = [
  {
    client: "Janjua Sports — Sialkot",
    industry: "Ecommerce / DTC",
    title: "Janjua Sports — Full-Stack Ecommerce Platform",
    description:
      "A full-stack Next.js storefront for a Sialkot sports brand — seven category stores, COD-first checkout, per-product WhatsApp ordering and a wholesale lane, built and owned end-to-end.",
    image: "/assets/work-janjua-sports.webp",
    link: "/work/janjua-sports-ecommerce",
    tags: ["Next.js", "Custom Cart", "COD Checkout", "WhatsApp Ordering", "Wholesale Lane"],
    metrics:
      "7 category storefronts · COD-first checkout · WhatsApp ordering built-in · 15K+ orders delivered (brand-reported)",
  },
  {
    client: "Concept Demo — Restaurant / Hospitality",
    industry: "Restaurant / Hospitality",
    title: "Love Bites — A Brand-First Restaurant Website",
    description:
      "A live concept demo proving restaurant sites can carry a real personality — poster-wall identity, a 56-item menu priced per city, verbatim reviews and branch pages. Zero carts, by design.",
    image: "/assets/work-lovebites.webp",
    link: "/work/lovebites-restaurant-website",
    tags: ["Next.js", "Brand Experience", "Menu as Content", "Multi-Branch", "Local Discovery"],
    metrics:
      "3 branch pages, one brand system · 56-item menu priced per city · 10 poster prints · 0 checkout buttons — by design",
  },
  {
    client: "RRRTX Systems — Open Source",
    industry: "AI / Automation",
    title: "Gemma 4 RSS Intelligence Agent",
    description:
      "A self-hosted Python agent that reads 25+ developer feeds every six hours, uses Gemma 4 E4B (128K context, via Ollama) to separate signal from noise, and posts clean Slack digests — $0 in API costs.",
    image: "/assets/work-gemma-agent.webp",
    link: "/work/gemma-rss-intelligence-agent",
    tags: ["Python", "Gemma 4", "Ollama", "Slack Digests", "Open Source"],
    metrics: "25+ feeds every 6 hours · $0 monthly AI cost · $7/month total infra · 128K-context local model",
  },
];

export function FeaturedWork({ items }: { items?: WorkItem[] }) {
  const projects = items && items.length > 0 ? items : defaultProjects;

  return (
    <SectionWrapper id="work" className="py-24 lg:py-32 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-cyan-500/[0.03] rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-16 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400 mb-4">
              Featured Work
            </p>
            <h2 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-white">
              Systems That Ship.
            </h2>
          </div>
          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors"
          >
            View all work <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Asymmetric grid: first card large, remaining smaller */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Hero card — first project gets full-width left column */}
          {projects.length > 0 && (
            <div
              className="premium-card group relative overflow-hidden rounded-3xl lg:row-span-2"
            >
              <div className="relative aspect-[16/10] lg:aspect-auto lg:h-[55%] overflow-hidden">
                <SmartImage
                  src={projects[0].image}
                  alt={projects[0].title}
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  className="h-full w-full object-cover opacity-75 transition-[transform,opacity] duration-700 ease-[var(--ease-premium)] group-hover:scale-[1.04] group-hover:opacity-95"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/60 to-transparent" />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  {projects[0].tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-md bg-black/50 backdrop-blur-sm text-slate-300 border border-white/10"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-6 lg:p-8">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-400">
                    {projects[0].industry}
                  </span>
                  <span className="text-[10px] text-slate-500">{projects[0].client}</span>
                </div>
                <h3 className="text-xl lg:text-2xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors duration-300">
                  {projects[0].title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-5">
                  {projects[0].description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                    <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                    {projects[0].metrics}
                  </div>
                  <Link
                    href={projects[0].link}
                    target={projects[0].link.startsWith("http") ? "_blank" : undefined}
                    rel={projects[0].link.startsWith("http") ? "noopener noreferrer" : undefined}
                    aria-label={`Open ${projects[0].title}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-400 transition-colors"
                  >
                    {projects[0].link.startsWith("/") ? (
                      <ArrowRight className="w-3.5 h-3.5" />
                    ) : projects[0].link.includes("github") ? (
                      <Code className="w-3.5 h-3.5" />
                    ) : (
                      <ExternalLink className="w-3.5 h-3.5" />
                    )}
                    {projects[0].link.startsWith("/")
                      ? "View Case Study"
                      : projects[0].link.includes("github")
                        ? "View Code"
                        : "Live Site"}
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Remaining cards stacked on the right */}
          <div className="flex flex-col gap-6">
            {projects.slice(1).map((project) => (
              <div
                key={project.title}
                className="premium-card group relative flex flex-col overflow-hidden rounded-2xl sm:flex-row"
              >
                {/* Thumbnail */}
                <div className="relative w-full sm:w-48 aspect-[16/10] sm:aspect-auto shrink-0 overflow-hidden">
                  <SmartImage
                    src={project.image}
                    alt={project.title}
                    sizes="(min-width: 640px) 192px, 100vw"
                    className="h-full w-full object-cover opacity-75 transition-[transform,opacity] duration-700 ease-[var(--ease-premium)] group-hover:scale-[1.04] group-hover:opacity-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#020617]/80 hidden sm:block" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/80 to-transparent sm:hidden" />
                </div>

                <div className="p-5 flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-400">
                      {project.industry}
                    </span>
                    <span className="text-[10px] text-slate-500">{project.client}</span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors duration-300">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-3 line-clamp-2">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {project.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider rounded bg-slate-900/80 text-slate-500 border border-slate-800/50"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300">
                      <TrendingUp className="w-3 h-3 text-cyan-400" />
                      <span className="truncate">{project.metrics}</span>
                    </div>
                    <Link
                      href={project.link}
                      target={project.link.startsWith("http") ? "_blank" : undefined}
                      rel={project.link.startsWith("http") ? "noopener noreferrer" : undefined}
                      aria-label={`Open ${project.title}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-cyan-400 transition-colors shrink-0"
                    >
                      {project.link.startsWith("/") ? (
                        <ArrowRight className="w-3.5 h-3.5" />
                      ) : project.link.includes("github") ? (
                        <Code className="w-3.5 h-3.5" />
                      ) : (
                        <ExternalLink className="w-3.5 h-3.5" />
                      )}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
