"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ShoppingCart, Bot, Target, RefreshCw, MessageSquare, Search, Workflow, Palette, type LucideIcon } from "lucide-react";
import { getIcon } from "@/lib/icon-map";

type ServiceItem = {
  icon?: LucideIcon;
  iconName?: string | null;
  title: string;
  description: string;
  href: string;
  tags: string[];
};

const allServices: ServiceItem[] = [
  {
    icon: ShoppingCart,
    title: "Custom Ecommerce",
    description: "Built-from-scratch online stores with real cart logic, payment flows, inventory management, and conversion architecture.",
    href: "/services/ecommerce",
    tags: ["Next.js", "Stripe", "Custom Cart", "Admin Dashboard"],
  },
  {
    icon: Bot,
    title: "AI Systems & Agents",
    description: "AI systems that monitor, classify, summarize, and act on real business data — with guardrails, monitoring, and infrastructure you control.",
    href: "/services/ai-automation",
    tags: ["Python", "Local LLMs", "Slack", "APIs"],
  },
  {
    icon: Workflow,
    title: "Automation & Workflow Engineering",
    description: "Make.com, n8n, webhooks, and API integrations engineered as one monitored pipeline — with retries, alerts, and documentation.",
    href: "/services/automation-workflow-engineering",
    tags: ["Make.com", "n8n", "Webhooks", "CRM Sync"],
  },
  {
    icon: Target,
    title: "Lead Generation Systems",
    description: "Capture, qualify, and route leads automatically. Integrated forms, scoring, CRM handoffs, and follow-up sequences.",
    href: "/services/lead-generation",
    tags: ["Forms", "CRM", "Scoring", "Email"],
  },
  {
    icon: Palette,
    title: "Graphic & Brand Design",
    description: "Brand identity, social creatives, campaign assets, and presentation design — produced with engineering discipline, on brand and on time.",
    href: "/services/graphic-design",
    tags: ["Identity", "Social", "Campaigns", "Templates"],
  },
  {
    icon: RefreshCw,
    title: "Conversion Engineering & Website Rebuilds",
    description: "Audit, rebuild, and optimize — turning dead traffic into qualified leads and sales without losing what already works.",
    href: "/services/rebuilds",
    tags: ["CRO", "A/B Testing", "Performance", "SEO"],
  },
  {
    icon: MessageSquare,
    title: "Chatbots & AI Assistants",
    description: "Intelligent support agents that understand context and escalate to humans when needed.",
    href: "/services/chatbots",
    tags: ["RAG", "Context", "Handoff", "Analytics"],
  },
  {
    icon: Search,
    title: "SEO & AEO",
    description: "Technical foundation, structured data, and answer-engine optimization for revenue-driving keywords.",
    href: "/services/seo",
    tags: ["Schema", "Core Web Vitals", "AEO", "Content"],
  },
];

export function ServicesPageClient({ items }: { items?: ServiceItem[] }) {
  const services = items && items.length > 0 ? items : allServices;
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
              Services
            </p>
            <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">
              Custom Websites, Ecommerce{" "}
              <span className="text-gradient">&amp; AI Automation.</span>
            </h1>
            <p className="text-slate-400 max-w-2xl text-lg">
              Three ways we help: sell online with a custom website or store, automate
              repetitive work with AI and integrations, or improve the site you already
              have. From a focused business website to a full custom platform, each
              engagement is scoped to your actual problem — no package padding.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, i) => {
              const Icon = service.icon || getIcon(service.iconName);
              return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link
                  href={service.href}
                  className="group block h-full p-8 rounded-2xl bg-slate-950/40 border border-slate-800/50 hover:border-slate-700/80 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 mb-6">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                    {service.title}
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed mb-6">
                    {service.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {service.tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 group-hover:text-cyan-400 transition-colors">
                    Learn more <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </motion.div>
              );
            })}
          </div>
        </div>
      </section>

    </main>
  );
}
