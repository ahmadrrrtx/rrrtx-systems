import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, MapPin, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { SERVICE_AREA_CITIES } from "@/lib/location-data";
import { createMetadata, absoluteUrl } from "@/lib/seo";
import { SITE_URL, whatsappLink, WHATSAPP_DISPLAY } from "@/lib/site-config";

export const metadata: Metadata = createMetadata({
  title: "Service Areas — Web Design & Automation Across Punjab, Pakistan",
  description:
    "RRRTX Systems builds websites, ecommerce stores and automation systems for businesses across Punjab — Sialkot, Faisalabad, Chiniot, Sargodha, Jhang, Toba Tek Singh — and worldwide. WhatsApp 0313 778 1543.",
  path: "/locations",
});

export default function LocationsPage() {
  const url = absoluteUrl("/locations");
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        "@id": `${url}#service-areas`,
        name: "RRRTX Systems service areas",
        itemListElement: SERVICE_AREA_CITIES.map((city, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: city.name,
          url: `${SITE_URL}/locations/${city.slug}`,
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#020617]">
      <JsonLd id="schema-service-areas" data={schema} />
      <Navbar />
      <section className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400 mb-4">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> Service Areas
          </p>
          <h1 className="text-3xl lg:text-5xl font-bold text-white mb-5">
            Local roots in Punjab. <span className="text-gradient">Delivery worldwide.</span>
          </h1>
          <p className="text-slate-400 max-w-3xl text-lg mb-10">
            We work remote-first with clients everywhere — but our home ground is Punjab, Pakistan, where we build
            websites, ecommerce platforms and automation systems for businesses in the cities we know by heart.
            International clients get the same engineering standard and the same direct WhatsApp line.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
            {SERVICE_AREA_CITIES.map((city) => (
              <Link
                key={city.slug}
                href={`/locations/${city.slug}`}
                className="premium-card group rounded-2xl p-6 border border-slate-800/60 hover:border-cyan-400/30 transition-colors"
              >
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-400 mb-3">
                  <MapPin className="w-3 h-3" aria-hidden="true" /> Punjab, Pakistan
                </p>
                <h2 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">{city.name}</h2>
                <p className="text-sm text-slate-400 leading-relaxed mb-4">
                  {city.titleFocus.replace("Web Design & Automation in ", "")} — built for how {city.name} does business.
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-400">
                  {city.name} page <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-5 mb-14">
            <div className="rounded-2xl border border-slate-800/60 bg-slate-950/40 p-7">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-3">
                <Globe className="w-3.5 h-3.5" aria-hidden="true" /> International clients
              </p>
              <h2 className="text-xl font-bold text-white mb-3">Working with us from anywhere</h2>
              <p className="text-slate-300 leading-relaxed text-sm">
                Remote-first delivery, English-language documentation, and a portfolio of production systems that
                speak for itself — from the United States to the UAE. Time zones are a scheduling detail, not a
                barrier. Start with the <Link href="/contact" className="text-cyan-300 underline underline-offset-2 hover:text-cyan-200">strategy call form</Link> or WhatsApp below.
              </p>
            </div>
            <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-7">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-3">
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" /> Direct line
              </p>
              <h2 className="text-xl font-bold text-white mb-3">WhatsApp us</h2>
              <p className="text-slate-300 leading-relaxed text-sm mb-4">
                Local or international, the fastest conversation is one message: what your business does, and what
                you need built. We reply with a clear next step.
              </p>
              <a
                href={whatsappLink("Assalam o Alaikum! I found RRRTX Systems on Google — I want to discuss a project.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-sm font-semibold text-white"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" /> {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
