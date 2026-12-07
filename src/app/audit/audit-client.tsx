"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";

const reviewAreas = [
  {
    title: "Clarity & conversion",
    text: "Offer, audience, calls to action, forms, and buyer friction.",
  },
  {
    title: "Performance & UX",
    text: "Loading, mobile behavior, accessibility, and Core Web Vitals risks.",
  },
  {
    title: "Search foundations",
    text: "Indexability, metadata, structure, internal links, and content opportunities.",
  },
  {
    title: "Systems opportunity",
    text: "Automation, lead routing, integrations, ownership, and delivery risk.",
  },
];

const inputClass =
  "w-full rounded-md border border-line bg-paper px-4 py-3 text-body text-ink placeholder:text-ink-2/70 transition-colors duration-200 focus:border-green focus:outline-none focus:ring-2 focus:ring-green/20";
const labelClass = "mb-2 block font-mono text-label text-ink-2";

/**
 * AuditPage form (plan P5): same locked fields and /api/audit submission as
 * the legacy page, rebuilt on brand primitives.
 */
export default function AuditClient() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    websiteUrl: "",
    businessType: "Ecommerce",
    helpWith: "Conversion Rate Optimization",
    website: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "The audit request could not be submitted.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("A network error interrupted the request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="border-b border-line pt-32 pb-24">
      <Container>
        <div className="mx-auto max-w-5xl">
          <header className="mb-14 text-center">
            <Kicker>Conversion Engineering</Kicker>
            <h1 className="mx-auto mt-4 max-w-[18ch] text-display font-extrabold tracking-[-0.04em]">
              Free Systems &amp;{" "}
              <span className="text-green">Conversion Audit.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-[54ch] text-lead text-ink-2">
              Request a focused review of the technical and conversion
              constraints holding your website back.
            </p>
          </header>

          <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reviewAreas.map((area) => (
              <div
                key={area.title}
                className="rounded-lg border border-line bg-paper-2 p-5"
              >
                <h2 className="text-body font-bold text-ink">{area.title}</h2>
                <p className="mt-2 text-small leading-6 text-ink-2">
                  {area.text}
                </p>
              </div>
            ))}
          </div>

          {submitted ? (
            <div className="mx-auto max-w-2xl rounded-lg border border-green/40 bg-paper-2 p-8 text-center">
              <CheckCircle
                className="mx-auto mb-4 h-10 w-10 text-green"
                aria-hidden="true"
              />
              <h2 className="text-h3 font-bold tracking-tight">
                Audit request received
              </h2>
              <p className="mx-auto mt-3 max-w-[54ch] text-body text-ink-2">
                An RRRTX Systems engineer will review the information you
                submitted. We do not generate random scores or pretend to have
                crawled a site before a real review takes place.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button href="/open-source" variant="ghost">
                  Explore open source
                </Button>
                <Button href="/contact">
                  Discuss the project
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto max-w-2xl space-y-5 rounded-lg border border-line bg-paper-2 p-6 sm:p-9"
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="audit-website">Leave this field empty</label>
                <input
                  id="audit-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(event) =>
                    setForm({ ...form, website: event.target.value })
                  }
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="audit-name" className={labelClass}>
                    Your name
                  </label>
                  <input
                    id="audit-name"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={120}
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="audit-email" className={labelClass}>
                    Work email
                  </label>
                  <input
                    id="audit-email"
                    name="email"
                    autoComplete="email"
                    required
                    type="email"
                    maxLength={254}
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="audit-url" className={labelClass}>
                  Website URL
                </label>
                <input
                  id="audit-url"
                  name="websiteUrl"
                  required
                  type="url"
                  maxLength={2048}
                  placeholder="https://yourcompany.com"
                  value={form.websiteUrl}
                  onChange={(event) =>
                    setForm({ ...form, websiteUrl: event.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="audit-business" className={labelClass}>
                    Business type
                  </label>
                  <select
                    id="audit-business"
                    name="businessType"
                    value={form.businessType}
                    onChange={(event) =>
                      setForm({ ...form, businessType: event.target.value })
                    }
                    className={inputClass}
                  >
                    <option>Ecommerce</option>
                    <option>B2B Services</option>
                    <option>SaaS</option>
                    <option>Agency</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="audit-need" className={labelClass}>
                    Primary need
                  </label>
                  <select
                    id="audit-need"
                    name="helpWith"
                    value={form.helpWith}
                    onChange={(event) =>
                      setForm({ ...form, helpWith: event.target.value })
                    }
                    className={inputClass}
                  >
                    <option>Conversion Rate Optimization</option>
                    <option>Performance &amp; UX</option>
                    <option>SEO &amp; AEO</option>
                    <option>AI Automation</option>
                    <option>Full Rebuild</option>
                  </select>
                </div>
              </div>
              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50 p-3 text-small text-red-700"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  {error}
                </div>
              ) : null}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Submitting request…
                  </>
                ) : (
                  <>
                    Request my audit
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
              <p className="text-center text-label text-ink-2">
                Submitting this form requests a review; it does not trigger an
                automated crawl. See our{" "}
                <Link
                  href="/privacy"
                  className="border-b border-line text-ink hover:border-green hover:text-green"
                >
                  privacy policy
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </Container>
    </section>
  );
}
