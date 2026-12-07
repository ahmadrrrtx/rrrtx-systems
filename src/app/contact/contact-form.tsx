"use client";

import { useState } from "react";
import Link from "next/link";
import { Send, CheckCircle, AlertCircle, MessageCircle, Mail } from "lucide-react";
import { Button } from "@/components/site/button";
import {
  whatsappLink,
  WHATSAPP_DISPLAY,
  CONTACT_EMAIL,
} from "@/lib/site-config";

const services = [
  "Custom Ecommerce",
  "AI Systems & Agents",
  "Automation & Workflow Engineering",
  "Lead Generation Systems",
  "Graphic & Brand Design",
  "Conversion Engineering & Website Rebuilds",
  "Chatbots & AI Assistants",
  "SEO & AEO",
  "Not sure yet — let's talk",
];

const budgets = [
  "Under $5,000",
  "$5,000 – $10,000",
  "$10,000 – $25,000",
  "$25,000 – $50,000",
  "$50,000+",
];

const inputClass =
  "w-full rounded-md border border-line bg-paper px-4 py-3 text-body text-ink placeholder:text-ink-2/70 transition-colors duration-200 focus:border-green focus:outline-none focus:ring-2 focus:ring-green/20";
const labelClass = "mb-2 block font-mono text-label text-ink-2";

/**
 * ContactPage form (plan P5): WhatsApp is the primary channel, email the
 * ghost. Form fields are locked (plan §e.2) and still POST to /api/leads so
 * the dashboard keeps capturing leads (owner: dashboard stays).
 */
export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    service: "",
    budget: "",
    message: "",
    website: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error || "Your message could not be sent. Please try again.",
        );
        return;
      }
      setSubmitted(true);
    } catch (requestError) {
      console.error(requestError);
      setError("A network error interrupted the request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-12">
      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href={whatsappLink(
            "Assalam o Alaikum! I want to discuss a project with RRRTX Systems.",
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-center gap-3 rounded-md bg-green px-6 py-4 text-body font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          WhatsApp {WHATSAPP_DISPLAY}
        </a>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="flex items-center justify-center gap-3 rounded-md border border-line px-6 py-4 text-body font-semibold text-ink transition-colors duration-200 hover:border-ink"
        >
          <Mail className="h-5 w-5" aria-hidden="true" />
          {CONTACT_EMAIL}
        </a>
      </div>

      {submitted ? (
        <div className="mt-8 rounded-lg border border-green/40 bg-paper-2 px-8 py-14 text-center">
          <CheckCircle
            className="mx-auto mb-4 h-10 w-10 text-green"
            aria-hidden="true"
          />
          <h2 className="text-h3 font-bold tracking-tight">Message Received</h2>
          <p className="mt-2 text-body text-ink-2">
            We&apos;ll review your project and respond with the most useful next
            step.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-lg border border-line bg-paper-2 p-6 sm:p-8"
        >
          <div className="hidden" aria-hidden="true">
            <label htmlFor="contact-website">Leave this field empty</label>
            <input
              id="contact-website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={formData.website}
              onChange={(event) =>
                setFormData({ ...formData, website: event.target.value })
              }
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className={labelClass}>
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                autoComplete="name"
                maxLength={120}
                required
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className={inputClass}
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className={labelClass}>
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                autoComplete="email"
                maxLength={254}
                required
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className={inputClass}
                placeholder="you@company.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-company" className={labelClass}>
              Company
            </label>
            <input
              id="contact-company"
              name="company"
              autoComplete="organization"
              maxLength={160}
              type="text"
              value={formData.company}
              onChange={(e) =>
                setFormData({ ...formData, company: e.target.value })
              }
              className={inputClass}
              placeholder="Company or brand name"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-service" className={labelClass}>
                Service Interest
              </label>
              <select
                id="contact-service"
                name="service"
                required
                value={formData.service}
                onChange={(e) =>
                  setFormData({ ...formData, service: e.target.value })
                }
                className={inputClass}
              >
                <option value="">Select a service</option>
                {services.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="contact-budget" className={labelClass}>
                Budget Range
              </label>
              <select
                id="contact-budget"
                name="budget"
                required
                value={formData.budget}
                onChange={(e) =>
                  setFormData({ ...formData, budget: e.target.value })
                }
                className={inputClass}
              >
                <option value="">Select budget</option>
                {budgets.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className={labelClass}>
              Project Details
            </label>
            <textarea
              id="contact-message"
              name="message"
              maxLength={5000}
              required
              rows={4}
              value={formData.message}
              onChange={(e) =>
                setFormData({ ...formData, message: e.target.value })
              }
              className={`${inputClass} resize-none`}
              placeholder="Tell us about your project, goals, and timeline..."
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50 p-3 text-small text-red-700"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />{" "}
              {error}
            </div>
          ) : null}

          <p className="text-label text-ink-2">
            By submitting, you agree that RRRTX Systems may use these details to
            respond to your enquiry. Read our{" "}
            <Link
              href="/privacy"
              className="border-b border-line text-ink hover:border-green hover:text-green"
            >
              privacy policy
            </Link>
            .
          </p>

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? "Sending..." : "Send Message"}
            <Send className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      )}
    </div>
  );
}
