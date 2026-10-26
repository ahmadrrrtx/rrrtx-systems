"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ExternalLink, Code, ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/SmartImage";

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
  {
    client: "RRRTX Labs — Public Demo & Blueprint",
    industry: "Automation / No-Code",
    title: "Make.com Automation Agent — Forms → API → Gmail",
    description:
      "A compact Make.com automation agent — Google Form responses watched in Sheets, processed through an HTTP API call, delivered by Gmail. Publicly demoed on LinkedIn; the scenario blueprint is published for reuse.",
    image: "/assets/work-make-agent.webp",
    link: "/work/make-automation-agent",
    tags: ["Make.com", "Google Sheets", "HTTP API", "Gmail", "Blueprints"],
    metrics:
      "3-module scenario: Sheets → HTTP → Gmail · Scheduled polling trigger · Public LinkedIn demo · Blueprint published for reuse",
  },
];

export function WorkPageClient({ items }: { items?: WorkItem[] }) {
  const projects = items && items.length > 0 ? items : defaultProjects;
  return (
    <main className="relative min-h-screen bg-[#020617]">

      <section data-reveal className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400 mb-4">
              Portfolio
            </p>
            <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">
              Work That{" "}
              <span className="text-gradient">Ships.</span>
            </h1>
            <p className="text-slate-400 max-w-2xl text-lg">
              Client work, open-source systems, and clearly-labelled concept demos —
              every project is a real, working build with its evidence linked. The label
              on each card tells you exactly what it is.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-6">
            {projects.map((project, i) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                className="premium-card group relative overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SmartImage
                    src={project.image}
                    alt={project.title}
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/60 to-transparent" />
                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-md bg-black/40 backdrop-blur-sm text-slate-300 border border-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-400">
                      {project.industry}
                    </span>
                    <span className="text-[10px] text-slate-500">{project.client}</span>
                  </div>
                  <h2 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                    {project.title}
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed mb-4">
                    {project.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">
                      {project.metrics}
                    </span>
                    <Link
                      href={project.link}
                      target={project.link.startsWith("http") ? "_blank" : undefined}
                      rel={project.link.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-400 transition-colors"
                    >
                      {project.link.startsWith("/") ? (
                        <ArrowRight className="w-3.5 h-3.5" />
                      ) : project.link.includes("github") ? (
                        <Code className="w-3.5 h-3.5" />
                      ) : (
                        <ExternalLink className="w-3.5 h-3.5" />
                      )}
                      {project.link.startsWith("/")
                        ? "View Case Study"
                        : project.link.includes("github")
                          ? "View Code"
                          : "Live Site"}
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}
