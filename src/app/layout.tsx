import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LenisProvider } from "@/components/motion/lenis-provider";
import { PageTransition } from "@/components/motion/page-transition";
import { ScrollReveal } from "@/components/ScrollReveal";
import { StructuredData } from "@/components/StructuredData";
import { LazyChatbot } from "@/components/LazyChatbot";
import { VercelAnalytics } from "@/components/VercelAnalytics";
import { WhatsappButton } from "@/components/site/whatsapp-button";

/* Self-hosted, subsetted woff2 (build: pyftsubset → src/fonts). No Google Fonts. */
const hanken = localFont({
  src: "../fonts/HankenGrotesk-var.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-hanken",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

const jetbrains = localFont({
  src: "../fonts/JetBrainsMono-var.woff2",
  weight: "400 500",
  style: "normal",
  variable: "--font-jetbrains",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

export const metadata: Metadata = {
  title: {
    default: "RRRTX SYSTEMS | Custom Ecommerce & AI Systems Built to Convert",
    template: "%s | RRRTX SYSTEMS",
  },
  description:
    "Premium custom ecommerce websites and AI automation systems built from scratch. Engineering-first product studio for brands that outgrew templates. Next.js, Python agents, and conversion infrastructure.",
  keywords: [
    "custom ecommerce development",
    "AI automation agency",
    "custom agents",
    "lead generation systems",
    "website rebuild",
    "conversion optimization",
    "Next.js ecommerce",
    "AI chatbots",
    "SEO AEO",
    "product studio",
    "Vercel deployment",
    "Turso database",
    "custom website development",
    "ecommerce website design",
    "AI business automation",
    "digital product studio",
  ],
  authors: [{ name: "RRRTX SYSTEMS", url: "https://rrrtx-systems.com/" }],
  creator: "RRRTX SYSTEMS",
  publisher: "RRRTX SYSTEMS",
  metadataBase: new URL("https://rrrtx-systems.com/"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "RRRTX SYSTEMS | Custom Ecommerce & AI Systems Built to Convert",
    description:
      "Premium custom ecommerce websites and AI automation systems built from scratch. Engineering-first product studio for brands that outgrew templates.",
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "RRRTX SYSTEMS",
    images: [
      {
        url: "/brand/og-default.png",
        width: 1200,
        height: 630,
        alt: "RRRTX Systems",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RRRTX SYSTEMS | Custom Ecommerce & AI Systems Built to Convert",
    description:
      "Premium custom ecommerce websites and AI automation systems built from scratch. Engineering-first product studio.",
    images: ["/brand/og-default.png"],
    creator: "@rrrtx_systems",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-snippet": -1,
    },
  },
  verification: {
    google: "P-JJqDq0XPsyg9Fs-hho1F9oKLloYaJsDZ5jNlSFlVs",
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${hanken.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/brand/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
        <meta name="theme-color" content="#FAF9F7" />
        <script
          dangerouslySetInnerHTML={{
            // motion-ready pre-paints the line-mask hide window (P2, M2);
            // motion-fallback (3 s) is the safety net if the motion bundle
            // never runs. Reduced motion never gets motion-ready.
            __html:
              "try{var d=document.documentElement;d.classList.add('rrrtx-js');" +
              "var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;" +
              "if(!rm){d.classList.add('motion-ready');setTimeout(function(){d.classList.add('motion-fallback')},3000)}" +
              "else{d.classList.add('motion-fallback')}}catch(e){}",
          }}
        />
      </head>
      <body className="bg-paper text-ink font-sans antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <StructuredData />
        <div id="main-content" tabIndex={-1}>
          <PageTransition>
            <LenisProvider>{children}</LenisProvider>
          </PageTransition>
        </div>
        <ScrollReveal />
        {/* Chatbot kept per owner decision — redesigned before P6 (settings keys die in 0004). */}
        <LazyChatbot />
        <WhatsappButton />
        <VercelAnalytics />
      </body>
    </html>
  );
}
