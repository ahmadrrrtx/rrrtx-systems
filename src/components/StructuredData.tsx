import { JsonLd } from "./JsonLd";
import { SITE_NAME, SITE_URL, WHATSAPP_TEL } from "@/lib/site-config";
import { SERVICE_AREA_CITIES } from "@/lib/location-data";

export function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/assets/rrrtx-logo.png`,
          width: 177,
          height: 68,
        },
        description:
          "Engineering-first product studio building custom ecommerce platforms, AI automations, and lead generation systems.",
        sameAs: [
          "https://github.com/ahmadrrrtx",
          "https://www.linkedin.com/company/133734086",
          "https://www.instagram.com/rrrtxsystems/",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          telephone: WHATSAPP_TEL,
          availableLanguage: ["English", "Urdu"],
          url: `${SITE_URL}/contact`,
        },
        // Local service cities (Punjab, Pakistan) alongside worldwide delivery —
        // keeps Name/Phone consistency with the Google Business Profile.
        areaServed: [
          "Worldwide",
          ...SERVICE_AREA_CITIES.map((city) => ({
            "@type": "City",
            name: `${city.name}, Punjab, Pakistan`,
            sameAs: `${SITE_URL}/locations/${city.slug}`,
          })),
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return <JsonLd id="schema-site-identity" data={data} />;
}
