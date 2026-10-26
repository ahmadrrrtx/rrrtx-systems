import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SmartImage } from "@/components/SmartImage";
import { JsonLd } from "@/components/JsonLd";
import { SERVICE_AREA_CITIES, serviceAreaCity } from "@/lib/location-data";
import { serviceData } from "@/lib/service-data";
import { createMetadata, absoluteUrl } from "@/lib/seo";
import { SITE_URL, whatsappLink, WHATSAPP_DISPLAY } from "@/lib/site-config";

/**
 * Static service-area landing pages (SSG): no database, no dynamic data —
 * these pages exist purely so that local search intent ("web design in
 * Sialkot", "automation company Faisalabad") has a real, honest page to
 * land on, with Service/FAQ/Breadcrumb structured data attached.
 */
export function generateStaticParams() {
  return SERVICE_AREA_CITIES.map((city) => ({ slug: city.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const city = serviceAreaCity(slug);
  if (!city) {
    return createMetadata({ title: "Service Area Not Found", description: "The requested service area is not available.", path: `/locations/${slug}`, noIndex: true });
  }
  return createMetadata({
    title: city.titleFocus,
    description: city.metaDescription,
    path: `/locations/${city.slug}`,
    image: `/assets/location-${city.slug}.webp`,
  });
}

export default async function CityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const city = serviceAreaCity(slug);
  if (!city) notFound();

  const url = absoluteUrl(`/locations/${city.slug}`);
  const services = city.emphasizedServices.flatMap((serviceSlug) => {
    const entry = serviceData[serviceSlug];
    return entry ? [{ slug: serviceSlug, ...entry }] : [];
  });
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        serviceType: "Web design, ecommerce development, and business automation",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "City", name: `${city.name}, Punjab, Pakistan` },
        url,
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: city.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Service Areas", item: `${SITE_URL}/locations` },
          { "@type": "ListItem", position: 3, name: city.name, item: url },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#020617]">
      <JsonLd id={`schema-city-${city.slug}`} data={schema} />
      <Navbar />
      <article className="pt-32 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/locations" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 mb-10">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> All service areas
          </Link>

          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-purple-400 mb-4">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> {city.name}, Punjab, Pakistan
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white leading-tight mb-6">
            {city.titleFocus}
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed max-w-3xl mb-10">{city.intro}</p>

          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-slate-800 mb-14">
            <SmartImage
              src={`/assets/location-${city.slug}.webp`}
              alt={`${city.name} — web design and automation by RRRTX Systems`}
              priority
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/60 via-transparent to-transparent" aria-hidden="true" />
          </div>

          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-6 mb-14">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-400 mb-3">Talk to us directly</p>
            <p className="text-slate-300 mb-4 text-sm">
              The fastest way to start: one WhatsApp message. Tell us what your business needs and we reply with a clear next step — no forms, no obligation.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappLink(city.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-sm font-semibold text-white"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp {WHATSAPP_DISPLAY}
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-700 text-sm font-medium text-slate-300 hover:text-cyan-400 hover:border-cyan-400/40 transition-colors"
              >
                Discuss Your Project <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <section className="mb-14">
            <h2 className="text-2xl font-bold text-white mb-6">Why {city.name} businesses build with us</h2>
            <div className="space-y-5">
              {city.industryAngle.map((paragraph, index) => (
                <p key={index} className="text-slate-300 leading-relaxed max-w-3xl">{paragraph}</p>
              ))}
            </div>
          </section>

          {city.localProof && (
            <section className="mb-14">
              <div className="rounded-2xl border border-slate-800/60 bg-slate-950/40 p-7">
                <p className="text-xs uppercase tracking-[0.2em] text-purple-400 mb-3">From our work</p>
                <p className="text-slate-300 leading-relaxed mb-4">{city.localProof.line}</p>
                <Link
                  href={`/work/${city.localProof.projectSlug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Read the case study <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}

          <section className="mb-14">
            <h2 className="text-2xl font-bold text-white mb-3">Most requested in {city.name}</h2>
            <p className="text-slate-400 mb-6 text-sm">
              Every service we offer is available in {city.name} — these are the ones local businesses ask for first.
            </p>
            <div className="grid sm:grid-cols-3 gap-5 mb-6">
              {services.map((service) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="premium-card group rounded-2xl p-6 border border-slate-800/60 hover:border-cyan-400/30 transition-colors"
                >
                  <h3 className="text-base font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">{service.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{service.headline}</p>
                </Link>
              ))}
            </div>
            <Link href="/services" className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-400 hover:text-cyan-300">
              View all services <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </section>

          <section className="mb-14">
            <h2 className="text-2xl font-bold text-white mb-6">{city.name} FAQ</h2>
            <div className="space-y-4">
              {city.faqs.map((faq) => (
                <details key={faq.question} className="rounded-2xl border border-slate-800/60 bg-slate-950/40 p-6 group">
                  <summary className="flex items-center justify-between cursor-pointer text-white font-semibold text-base list-none">
                    {faq.question}
                    <span className="text-slate-500 group-open:rotate-180 transition-transform" aria-hidden="true">▾</span>
                  </summary>
                  <p className="text-slate-300 leading-relaxed mt-4">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-r from-blue-950/30 to-purple-950/30 p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-3">Building something in {city.name}?</h2>
            <p className="text-slate-400 mb-6">Tell us about the business and the goal. We map the safest, highest-leverage next step — free.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={whatsappLink(city.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-sm font-semibold text-white"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp {WHATSAPP_DISPLAY}
              </a>
              <Link href="/pricing" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-700 text-sm font-semibold text-slate-300 hover:text-cyan-400 hover:border-cyan-400/40 transition-colors">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> See pricing
              </Link>
            </div>
          </div>
        </div>
      </article>
      <Footer />
    </main>
  );
}
