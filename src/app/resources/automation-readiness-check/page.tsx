import type { Metadata } from "next";
import AutomationReadinessClient from "./readiness-client";
import { createMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = createMetadata({
  title: "Free Automation Readiness Check — Score Your Business in 2 Minutes",
  description:
    "Free tool, no signup: answer eight quick questions about your workflows and see how automation-ready your business is — and which systems to build first.",
  path: "/resources/automation-readiness-check",
});

export default function AutomationReadinessPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "RRRTX Automation Readiness Check",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: "https://rrrtx-systems.com/resources/automation-readiness-check",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  };
  return (
    <>
      <JsonLd id="schema-automation-readiness" data={schema} />
      <Navbar />
      <AutomationReadinessClient />
      <Footer />
    </>
  );
}
