/**
 * Service-area landing pages: the cities RRRTX Systems actively serves in
 * Punjab, Pakistan, alongside its international clients.
 *
 * Why this file exists
 * --------------------
 * Local search ("web design company in Sialkot", "automation services
 * Faisalabad") is won by pages that are genuinely about that city — its
 * industries, its businesses, its realities — not by a template with the
 * city name swapped in. Each entry below carries city-specific copy written
 * around what that city's economy actually runs on, plus a local FAQ. The
 * landing page renders it with Service, FAQPage and Breadcrumb structured
 * data so Google can attribute the page to the right local intent.
 *
 * The /locations hub and every city page are statically generated
 * (generateStaticParams) — no database involvement — so they are always
 * available, fast, and listed in sitemap.xml.
 */

export type CityFaq = { question: string; answer: string };

export type ServiceAreaCity = {
  slug: string;
  name: string;
  /** SEO title fragment, e.g. "Web Design & Automation in Sialkot". */
  titleFocus: string;
  /** Meta description (unique per city). */
  metaDescription: string;
  /** Opening paragraph, after the H1. */
  intro: string;
  /** Body paragraphs about the city's economy and why it needs these services. */
  industryAngle: string[];
  /** Service slugs (from service-data) most requested in this city. */
  emphasizedServices: string[];
  /** Optional local proof: a case study slug + why it matters here. */
  localProof?: { projectSlug: string; line: string };
  faqs: CityFaq[];
  /** Pre-filled WhatsApp opening message for this city. */
  whatsappMessage: string;
};

export const SERVICE_AREA_CITIES: ServiceAreaCity[] = [
  {
    slug: "sialkot",
    name: "Sialkot",
    titleFocus: "Web Design & Automation in Sialkot",
    metaDescription:
      "Web design, ecommerce and AI automation for Sialkot businesses — from sports goods exporters to surgical instrument manufacturers. Custom-built, owned outright. WhatsApp +92 313 778 1543.",
    intro:
      "Sialkot doesn't wait for the world to come to it. The city manufactures soccer balls for the World Cup, cricket gear for international brands, and surgical instruments for hospitals on every continent — from thousands of workshops and factories run by families who have perfected their craft for generations.",
    industryAngle: [
      "That is exactly why a template website undersells a Sialkot business. Your buyers — importers, distributors, sports clubs, hospital procurement teams — judge you by your digital presence before they ever judge your samples. A generic theme with stock photos says 'small supplier'. A custom-built platform with a real product catalog, clean enquiry flows and fast pages says 'serious manufacturer'.",
      "We build for how Sialkot actually sells: product catalogs that present your range the way exporters need them seen, B2B enquiry and quotation flows instead of forced retail checkouts, WhatsApp-first communication your team already runs on, and automation that quietly handles repetitive work — order follow-ups, lead capture, inventory updates — while you focus on production.",
      "Our Sialkot roots are real: the Janjua Sports ecommerce platform in our portfolio is a full custom storefront built for a Sialkot sports brand — COD checkout, WhatsApp ordering, seven category stores, wholesale lane included.",
    ],
    emphasizedServices: ["ecommerce", "lead-generation", "automation-workflow-engineering"],
    localProof: {
      projectSlug: "janjua-sports-ecommerce",
      line: "A full-stack ecommerce platform built for a Sialkot sports brand — see how a custom storefront beats a rented template.",
    },
    faqs: [
      {
        question: "How much does a website cost in Sialkot?",
        answer:
          "The same as anywhere in Pakistan: simple business sites typically run PKR 25,000–80,000, professional business builds PKR 80,000–250,000+, and custom ecommerce PKR 80,000–600,000+ depending on catalogue size and features. We scope every project individually — see our pricing page or message us on WhatsApp for a quote based on your actual requirements.",
      },
      {
        question: "Can you build a website for my export business in Sialkot?",
        answer:
          "Yes — exporter-focused sites are one of our core strengths: product catalogues organised the way international buyers browse, B2B enquiry and RFQ flows, and pages fast enough to hold attention from Europe or the US. Several of our services were designed around exactly this use case.",
      },
      {
        question: "Do you meet clients in Sialkot?",
        answer:
          "We work remote-first — everything from scoping to launch happens over WhatsApp, calls and email, which keeps costs down and delivery fast. Most of our clients never need an in-person meeting, and the ones who prefer one usually find a call covers it better.",
      },
    ],
    whatsappMessage:
      "Assalam o Alaikum! I found RRRTX Systems on Google — I need a website / ecommerce store for my business in Sialkot.",
  },
  {
    slug: "faisalabad",
    name: "Faisalabad",
    titleFocus: "Web Design & Automation in Faisalabad",
    metaDescription:
      "Custom websites, ecommerce stores and workflow automation for Faisalabad's textile and garment businesses. Built for B2B and D2C selling. WhatsApp +92 313 778 1543.",
    intro:
      "Faisalabad is Pakistan's textile capital — a city where thousands of mills, garment units, wholesalers and emerging brands turn fabric into the country's exports. It is also a city where business still runs on phone calls, order books and WhatsApp threads that stretch back for years.",
    industryAngle: [
      "That works — until it doesn't. When a garment brand's customers start asking for an online catalogue, when wholesale buyers expect current stock and pricing without a phone call, or when order follow-ups depend on one person remembering, the manual system becomes the ceiling on growth.",
      "We build the systems that remove that ceiling for Faisalabad businesses: ecommerce storefronts that handle both retail and wholesale lanes, product catalogues that stay current without a developer, automation that captures every enquiry and follows it up, and analytics that tell you which products actually move.",
      "And because we build custom rather than renting you a template, the platform is yours — no platform commission on every order, no vendor lock-in, no asking permission to add a product.",
    ],
    emphasizedServices: ["ecommerce", "automation-workflow-engineering", "rebuilds"],
    faqs: [
      {
        question: "How much does an ecommerce website cost in Faisalabad?",
        answer:
          "Custom ecommerce in Pakistan typically ranges from PKR 80,000 to 600,000+ depending on catalogue size, payment and delivery integrations, and whether you need wholesale/B2B flows. We quote per project after understanding your range and how you sell — message us on WhatsApp and we'll give you a realistic number.",
      },
      {
        question: "Can you build a wholesale + retail store together?",
        answer:
          "Yes. Serving both wholesale buyers and retail customers from one platform — with separate pricing, minimum order quantities and enquiry flows — is a pattern we deliberately build for. See the Janjua Sports case study for a live example of a retail storefront with a dedicated wholesale lane.",
      },
      {
        question: "We already have a website that doesn't bring orders. Can you fix it?",
        answer:
          "That is one of our core services — website rebuilds focused on conversion, not just appearance. We audit what is leaking (speed, structure, trust signals, mobile experience, enquiry flow) and rebuild what matters. Start with the conversion rebuilds service page or a free conversation on WhatsApp.",
      },
    ],
    whatsappMessage:
      "Assalam o Alaikum! I found RRRTX Systems on Google — I need a website / ecommerce store for my business in Faisalabad.",
  },
  {
    slug: "chiniot",
    name: "Chiniot",
    titleFocus: "Web Design & Automation in Chiniot",
    metaDescription:
      "Websites, brand design and ecommerce for Chiniot businesses — furniture craftsmen, retailers and restaurants. Custom-built, honestly priced. WhatsApp +92 313 778 1543.",
    intro:
      "Chiniot is famous for two things: furniture craftsmanship that has been refined for generations, and a food scene that punches far above the city's size. Both are businesses built on reputation and word of mouth — and both are exactly the kind of business that a good website multiplies.",
    industryAngle: [
      "A furniture buyer in Lahore or Islamabad deciding on a hand-crafted piece will look you up before they ever call. What they find — a proper catalogue of your work, your craft story, clean photos and an easy WhatsApp button — is the difference between 'let's visit the workshop' and 'next option'.",
      "For restaurants and food brands, we practice what we preach: our Love Bites concept demo — a full brand-first website for a three-city pizza company born in Chiniot — shows exactly what a food business's digital home should feel like: menu as content, branch pages, verbatim reviews, personality everywhere.",
      "And for every other business in between — retailers, workshops, service providers — the same principle applies: a fast, honest, well-built website plus automation that captures every enquiry is the cheapest employee you will ever hire.",
    ],
    emphasizedServices: ["graphic-design", "ecommerce", "chatbots"],
    localProof: {
      projectSlug: "lovebites-restaurant-website",
      line: "A brand-first restaurant website concept born from Chiniot's food scene — see what a real digital home looks like.",
    },
    faqs: [
      {
        question: "How much does a website cost in Chiniot?",
        answer:
          "Anywhere in Pakistan, a quality business website starts around PKR 25,000–80,000 for a simple site and PKR 80,000–250,000+ for a full custom build with more pages and features. We quote honestly per project — tell us what you need on WhatsApp and you'll get a clear number, not a vague range.",
      },
      {
        question: "Can you make a website for my furniture business?",
        answer:
          "Yes — furniture showrooms and workshops are a perfect fit for a catalogue-first website: your pieces presented properly, your craft story told, and a WhatsApp button that turns interest into a conversation. See our graphic & brand design and ecommerce services for how we approach this.",
      },
      {
        question: "Do you work with small businesses and first-time website owners?",
        answer:
          "Most of our local clients are exactly that — businesses getting their first real website. We keep the process simple, explain everything in plain words, and build something you own outright. The conversation starts with one message.",
      },
    ],
    whatsappMessage:
      "Assalam o Alaikum! I found RRRTX Systems on Google — I need a website for my business in Chiniot.",
  },
  {
    slug: "sargodha",
    name: "Sargodha",
    titleFocus: "Web Design & Automation in Sargodha",
    metaDescription:
      "Websites, ecommerce and business automation for Sargodha — from kinnow traders to retailers and growing SMEs. Custom-built systems you own. WhatsApp +92 313 778 1543.",
    intro:
      "Sargodha is the heart of Pakistan's citrus belt — kinnow country — and a city of traders, distributors, agri businesses and a fast-growing retail scene. Business here runs on relationships, seasonal cycles and long WhatsApp threads.",
    industryAngle: [
      "Seasonal, relationship-driven business has a specific digital need: systems that keep working when the season peaks. An ordering flow that lets buyers place and track orders without forty voice notes. A website that presents your operation to new buyers before the season starts. Automation that follows up on every enquiry during the rush instead of letting half of them slip.",
      "We build exactly that for Sargodha businesses — from a first proper website for a trading company, to an ecommerce store for a retailer, to workflow automation that quietly keeps orders, enquiries and follow-ups moving while your team handles what matters.",
      "Our Love Bites demo — a brand-first website for a food brand with a Sargodha branch — shows the standard we bring to local consumer businesses.",
    ],
    emphasizedServices: ["automation-workflow-engineering", "ecommerce", "lead-generation"],
    faqs: [
      {
        question: "How much does a website cost in Sargodha?",
        answer:
          "Market rates across Pakistan: simple business sites around PKR 25,000–80,000, larger custom builds PKR 80,000–250,000+, ecommerce PKR 80,000–600,000+ depending on catalogue and features. We scope per project and quote honestly — one WhatsApp message gets you a real number.",
      },
      {
        question: "Can you automate order follow-ups and enquiries?",
        answer:
          "Yes — that is our core strength. Our Make.com and Python automation systems capture form and WhatsApp enquiries, process them and deliver them where action happens, with no one checking a spreadsheet. See the Make.com case study for a live, documented example.",
      },
      {
        question: "Do you build websites for agri and trading businesses?",
        answer:
          "Yes. Trading and agri businesses need catalogue sites, buyer enquiry flows and follow-up automation more than fancy animations — and that is exactly what we build. Tell us how your business sells and we'll map the right system.",
      },
    ],
    whatsappMessage:
      "Assalam o Alaikum! I found RRRTX Systems on Google — I need a website / automation for my business in Sargodha.",
  },
  {
    slug: "jhang",
    name: "Jhang",
    titleFocus: "Web Design & Automation in Jhang",
    metaDescription:
      "Custom websites, ecommerce and automation for Jhang businesses. First websites, rebuilds and lead systems — built properly, priced honestly. WhatsApp +92 313 778 1543.",
    intro:
      "Jhang is agri heartland — a district of growers, traders and family businesses that supply the country, plus a young generation taking those businesses online for the first time. The leap from 'we've never needed a website' to 'our buyers expect one' is happening right now across Punjab.",
    industryAngle: [
      "The first website for a family business is a milestone, not a transaction. It has to present decades of reputation in a form new buyers trust: clean, fast, honest — with an enquiry flow that reaches the person who actually answers. Not a cheap template that looks like every other template.",
      "That is our favourite kind of project in Jhang: sitting with a business owner (over WhatsApp or a call), understanding how the business actually sells, and building the smallest system that makes the biggest difference — a proper website first, then enquiry automation, then whatever the growth demands next.",
      "And when a business already has a website that embarrasses them, our rebuild service exists for exactly that: same business, new digital standard.",
    ],
    emphasizedServices: ["seo", "rebuilds", "lead-generation"],
    faqs: [
      {
        question: "How much does a first website cost in Jhang?",
        answer:
          "A proper business website in Pakistan starts around PKR 25,000–80,000 for a focused site, with larger custom builds PKR 80,000–250,000+. For a first website we keep scope tight and honest — you get what your business actually needs, not a padded invoice. Message us for a quote.",
      },
      {
        question: "We have never had a website. Where do we start?",
        answer:
          "With a conversation, not a contract. Tell us what the business sells and who buys it — we'll recommend the smallest useful starting point (often a clean site with a WhatsApp enquiry flow) and you can grow from there. The first message is free.",
      },
      {
        question: "Can you help us show up on Google in Jhang?",
        answer:
          "Yes — SEO & AEO is one of our core services, and this page is part of how we practice it. Ranking takes time and honest work, but local searches are winnable with the right structure, content and consistency. See our SEO service page for how we approach it.",
      },
    ],
    whatsappMessage:
      "Assalam o Alaikum! I found RRRTX Systems on Google — I need a website for my business in Jhang.",
  },
  {
    slug: "toba-tek-singh",
    name: "Toba Tek Singh",
    titleFocus: "Web Design & Automation in Toba Tek Singh",
    metaDescription:
      "Websites, ecommerce and automation for Toba Tek Singh businesses — first websites, rebuilds and lead capture systems that work. WhatsApp +92 313 778 1543.",
    intro:
      "Toba Tek Singh sits on the corridor between Faisalabad and Multan — a city of agri trade, small manufacturing and service businesses that keep the district running. Like everywhere in Punjab, its customers have moved to Google and WhatsApp; the businesses are following.",
    industryAngle: [
      "The businesses that win local attention in a city like Toba Tek Singh are not the biggest — they are the easiest to find and the easiest to contact. A clean website that loads fast on a mobile connection, shows up when someone searches for what you sell, and ends every page with a WhatsApp button beats a fancy brochure nobody can find.",
      "We build that: focused websites and ecommerce stores for local retailers and traders, rebuilds for businesses whose current site hurts more than it helps, and lead capture systems so an enquiry at 11pm still gets a reply by 9am.",
      "Everything is built custom and owned by you — no monthly template rent, no commission on your orders, no being held hostage by whoever built your first site.",
    ],
    emphasizedServices: ["rebuilds", "ecommerce", "chatbots"],
    faqs: [
      {
        question: "How much does a website cost in Toba Tek Singh?",
        answer:
          "Pakistani market rates apply: simple business sites PKR 25,000–80,000, custom business builds PKR 80,000–250,000+, ecommerce PKR 80,000–600,000+ depending on features. We quote per project with no padding — WhatsApp us your requirements and get a straight answer.",
      },
      {
        question: "Can you redesign our old website?",
        answer:
          "Yes — website rebuilds are one of our flagship services. We audit the current site (speed, structure, trust, mobile experience, conversion flow) and rebuild it properly. If your old site is on a rented template, we move you onto something you own.",
      },
      {
        question: "Do you make websites that work on slow mobile internet?",
        answer:
          "Every site we build is engineered for speed and low data usage first — because that is how most of your customers will actually visit it. Fast, light pages are also a ranking factor on Google, so it pays twice.",
      },
    ],
    whatsappMessage:
      "Assalam o Alaikum! I found RRRTX Systems on Google — I need a website for my business in Toba Tek Singh.",
  },
];

/** Cities keyed by slug. */
export const serviceAreaCity = (slug: string): ServiceAreaCity | undefined =>
  SERVICE_AREA_CITIES.find((city) => city.slug === slug);
