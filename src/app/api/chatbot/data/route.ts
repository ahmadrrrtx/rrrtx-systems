import { NextResponse } from "next/server";
import { postCatalog } from "@/lib/post-data";
import { CONTACT_EMAIL } from "@/lib/site-config";

/**
 * Chatbot context payload — repo-owned (plan §flag 2, P6).
 *
 * The old route read `site_settings` + partner/CMS tables; all of those keys
 * and feeds die in migration `0004_redesign_content.sql`. The widget now
 * receives a static, typed payload only: locked pricing copy, the three
 * systems, and typed catalog posts. No database reads, no partner data.
 */
export const dynamic = "force-dynamic";

const SETTINGS = {
  chatbot_enabled: "true",
  chatbot_name: "RRRTX Assistant",
  chatbot_welcome:
    "Hi — I'm the RRRTX assistant. I answer only from this site's pages: systems, pricing, work, insights, and process. What would you like to know?",
  chatbot_about:
    "RRRTX SYSTEMS builds custom ecommerce websites and AI automation systems from scratch for brands that outgrew templates.",
  chatbot_contact_cta: "Discuss Your Project",
  contact_email: CONTACT_EMAIL,
};

const SYSTEMS = [
  {
    title: "Front Desk",
    shortDescription: "Front-desk operations on desk.rrrtx-systems.com.",
  },
  {
    title: "Commerce & Web Systems",
    shortDescription: "Custom ecommerce platforms with real cart logic — from $2,500.",
  },
  {
    title: "AI Agents & Automation",
    shortDescription: "Python · Make.com · n8n pipelines with guardrails — from $2,500.",
  },
];

const PRICING = [
  { title: "Audit", startingPrice: "$250", description: "Credited toward the build." },
  { title: "Custom Builds", startingPrice: "$2,500–$8,000", description: "Scoped, fixed-scope builds." },
  { title: "Care & Growth", startingPrice: "$300+/mo", description: "Retainer for monitoring and iteration." },
];

export async function GET() {
  const blog = Object.values(postCatalog)
    .filter((post) => post.status === "published")
    .slice(0, 3)
    .map(({ title, slug }) => ({ title, slug }));

  return NextResponse.json(
    {
      settings: SETTINGS,
      services: SYSTEMS,
      pricing: PRICING,
      projects: [],
      testimonials: [],
      team: [],
      blog,
    },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600" } }
  );
}
