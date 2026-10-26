import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { HeroSceneLoader } from "./HeroSceneLoader";

export function Hero({
  titleLines,
  subtitle,
  ctaText,
  ctaLink,
}: {
  titleLines?: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
}) {
  const lines = titleLines
    ? titleLines.split(",").map((line) => line.trim()).filter(Boolean)
    : ["Websites, Ecommerce", "& AI Automations", "Built Around", "Your Business"];
  const activeSubtitle = subtitle || "Custom websites and online stores, AI assistants, and workflow automations — built for businesses that want to sell more online and stop doing repetitive work by hand.";
  const activeCtaText = ctaText || "Discuss Your Project";
  const activeCtaLink = ctaLink || "/contact";

  return (
    <section className="relative isolate min-h-[100dvh] flex items-center overflow-hidden pt-28 lg:pt-32 pb-16 lg:pb-20">
      <HeroSceneLoader />
      <div className="absolute inset-0 soft-grid pointer-events-none z-[1] opacity-70" aria-hidden="true" />
      <div className="absolute top-0 left-0 right-0 h-40 lg:h-48 pointer-events-none z-[3] bg-gradient-to-b from-[#020617] via-[#020617]/75 to-transparent" />
      <div className="absolute inset-0 pointer-events-none z-[1]" aria-hidden="true">
        <div className="absolute top-[12%] right-[12%] w-[620px] h-[620px] bg-purple-600/[0.11] rounded-full blur-[130px]" />
        <div className="absolute bottom-[8%] left-[8%] w-[540px] h-[540px] bg-cyan-500/[0.09] rounded-full blur-[110px]" />
        <div className="absolute left-1/2 top-1/3 w-[340px] h-[340px] -translate-x-1/2 rounded-full bg-blue-500/[0.045] blur-[90px]" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid md:grid-cols-2 gap-10 md:gap-8 items-center">
          <div className="space-y-8">
            <h1 className="text-4xl sm:text-5xl md:text-[clamp(2.6rem,5.5vw,4.75rem)] font-bold leading-[1.04] tracking-tight">
              {lines.map((line, index) => {
                const isGradient = index === 1 || index === 2;
                return <span key={`${line}-${index}`} className={isGradient ? "text-gradient" : "text-white"}>{line}{index < lines.length - 1 && <br />}</span>;
              })}
            </h1>
            <p className="text-base lg:text-lg text-slate-300 max-w-xl leading-relaxed">{activeSubtitle}</p>
            <div className="flex flex-wrap gap-4">
              <Link prefetch={false} href={activeCtaLink} className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-900/25 hover:shadow-purple-900/40">
                {activeCtaText}<ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link prefetch={false} href="/work" className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-300 rounded-lg border border-slate-700 hover:border-slate-500 hover:text-white transition-all bg-slate-900/30">
                <Play className="premium-icon w-4 h-4 group-hover:text-cyan-300" aria-hidden="true" />Explore Our Work
              </Link>
            </div>
            <p className="text-xs text-slate-500 tracking-wide">
              Founder-led engineering &middot; Remote delivery &middot; Clear project scope
            </p>
          </div>

          <div className="relative hidden md:block">
            <div className="relative mx-auto aspect-square w-full max-w-[430px] lg:max-w-[600px]">
              <div className="absolute inset-[7%] rounded-full border border-cyan-400/[0.08] bg-gradient-to-br from-cyan-500/[0.055] via-transparent to-purple-500/[0.07] shadow-[inset_0_0_90px_rgba(34,211,238,.035),0_0_90px_-40px_rgba(139,92,246,.3)]" aria-hidden="true" />
              <div className="absolute inset-[16%] rounded-full border border-dashed border-slate-500/[0.14] animate-[spin_36s_linear_infinite] motion-reduce:animate-none" aria-hidden="true" />
              <Image src="/assets/hero-holographic-hand.webp" alt="RRRTX system architecture visualization" fill sizes="(min-width: 1280px) 600px, 50vw" className="object-contain drop-shadow-[0_28px_48px_rgba(8,145,178,.16)] animate-float" />
              <div className="premium-surface animate-float absolute top-10 right-0 rounded-xl px-4 py-3" style={{ animationDelay: "-1.2s", animationDuration: "6.4s" }}><div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-slate-300 mb-1"><span className="h-[6px] w-[6px] rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" aria-hidden="true" />AI Automations</div><div className="text-sm font-semibold text-cyan-300">Workflows that save time</div></div>
              <div className="premium-surface animate-float absolute top-1/3 -left-4 rounded-xl px-4 py-3" style={{ animationDelay: "-3s", animationDuration: "7.2s" }}><div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-slate-300 mb-1"><span className="h-[6px] w-[6px] rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" aria-hidden="true" />Lead Generation</div><div className="text-sm font-semibold text-purple-300">Leads captured and qualified automatically</div></div>
              <div className="premium-surface animate-float absolute bottom-20 right-4 rounded-xl px-4 py-3" style={{ animationDelay: "-4.4s", animationDuration: "6.8s" }}><div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-slate-300 mb-1"><span className="h-[6px] w-[6px] rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" aria-hidden="true" />Conversion Engineering</div><div className="text-sm font-semibold text-blue-300">Journeys designed to convert</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
