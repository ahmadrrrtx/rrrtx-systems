"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { trackEvent } from "@/components/AnalyticsClient";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/site-config";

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

export function ContactPageClient() {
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
        setError(data.error || "Your message could not be sent. Please try again.");
        return;
      }
      setSubmitted(true);
      trackEvent("generate_lead", { form: "contact", service: formData.service, budget: formData.budget });
    } catch (requestError) {
      console.error(requestError);
      setError("A network error interrupted the request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-[#020617]">

      <section className="pt-32 pb-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400 mb-4">
              Start a Project
            </p>
            <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-4">
              Let&apos;s Build Something That{" "}
              <span className="text-gradient">Converts.</span>
            </h1>
            <p className="text-slate-400 max-w-xl mx-auto">
              Tell us what you&apos;re building. We&apos;ll review the details and respond with a clear next step.
            </p>
            <p className="text-slate-400 text-sm mt-3">
              Faster to message? WhatsApp us at{" "}
              <a
                href={whatsappLink("Assalam o Alaikum! I want to discuss a project with RRRTX Systems.")}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline underline-offset-2 hover:text-cyan-200"
              >
                {WHATSAPP_DISPLAY}
              </a>
            </p>
          </motion.div>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16 rounded-2xl border border-green-500/20 bg-green-500/5"
            >
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">Message Received</h2>
              <p className="text-slate-400">
                We&apos;ll review your project and respond with the most useful next step.
              </p>
            </motion.div>
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-6 rounded-2xl border border-slate-800/60 bg-slate-950/40 p-8 transition-shadow duration-300 hover:shadow-[0_0_60px_-24px_rgba(34,211,238,.35)]"
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field empty</label>
                <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={(event) => setFormData({ ...formData, website: event.target.value })} />
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-300 mb-2">Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    maxLength={120}
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white placeholder-slate-500 transition-all duration-200 hover:border-slate-700 focus:outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15 focus:shadow-[0_0_26px_-8px_rgba(34,211,238,.4)]"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                  <input
                    id="contact-email"
                    name="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white placeholder-slate-500 transition-all duration-200 hover:border-slate-700 focus:outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15 focus:shadow-[0_0_26px_-8px_rgba(34,211,238,.4)]"
                    placeholder="you@company.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-company" className="block text-sm font-medium text-slate-300 mb-2">Company</label>
                <input
                    id="contact-company"
                    name="company"
                  autoComplete="organization"
                  maxLength={160}
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white placeholder-slate-500 transition-all duration-200 hover:border-slate-700 focus:outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15 focus:shadow-[0_0_26px_-8px_rgba(34,211,238,.4)]"
                  placeholder="Company or brand name"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="contact-service" className="block text-sm font-medium text-slate-300 mb-2">Service Interest</label>
                  <select
                    id="contact-service"
                    name="service"
                    required
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all appearance-none"
                  >
                    <option value="">Select a service</option>
                    {services.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-budget" className="block text-sm font-medium text-slate-300 mb-2">Budget Range</label>
                  <select
                    id="contact-budget"
                    name="budget"
                    required
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all appearance-none"
                  >
                    <option value="">Select budget</option>
                    {budgets.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-300 mb-2">Project Details</label>
                <textarea
                    id="contact-message"
                    name="message"
                  maxLength={5000}
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all resize-none"
                  placeholder="Tell us about your project, goals, and timeline..."
                />
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /> {error}
                </div>
              )}

              <p className="text-xs text-slate-400">
                By submitting, you agree that RRRTX Systems may use these details to respond to your enquiry. Read our <Link href="/privacy" className="text-cyan-300 underline underline-offset-2">privacy policy</Link>.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="premium-button inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send Message"}
                <Send className="w-4 h-4" />
              </button>
            </motion.form>
          )}
        </div>
      </section>

    </main>
  );
}
