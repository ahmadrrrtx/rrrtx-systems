"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { usePathname } from "next/navigation";
import { X, Send, ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import {
  CONTACT_EMAIL,
  WHATSAPP_DISPLAY,
  whatsappLink,
} from "@/lib/site-config";

interface ServiceSummary { title: string; shortDescription?: string | null }
interface PricingSummary { title: string; startingPrice?: string | null; description?: string | null }
interface ProjectSummary { title: string; industry?: string | null }
interface TestimonialSummary { name: string; role?: string | null; quote: string }
interface BlogSummary { title: string; slug: string }

interface ChatMessage {
  sender: "user" | "bot";
  text: string;
  links?: { label: string; href: string }[];
}

/** Page-aware starters (P7 research): each question is answerable by the engine. */
const DEFAULT_STARTERS = [
  "What do you build?",
  "How much does it cost?",
  "How does it work?",
  "Show me case studies",
];

function startersForPath(pathname: string | null): string[] {
  if (!pathname) return DEFAULT_STARTERS;
  if (pathname.startsWith("/pricing"))
    return [
      "What's included in the $250 audit?",
      "What does a build cost?",
      "Retainer details?",
    ];
  if (pathname.startsWith("/work"))
    return ["Show me case studies", "Ecommerce work?", "AI agent work?"];
  if (pathname.startsWith("/systems"))
    return [
      "How does the process work?",
      "What is Front Desk?",
      "AI agents?",
    ];
  if (pathname.startsWith("/contact"))
    return ["What's your reply time?", "WhatsApp you", "Book a call"];
  if (pathname.startsWith("/insights"))
    return ["Show me insights", "Latest articles?"];
  return DEFAULT_STARTERS;
}

/**
 * P7 assistant (docs/RESEARCH-visual-2026-12.md §3): theme-matched launcher
 * + panel built from the site's own tokens (paper/ink/line/green, rounded-md,
 * mono labels). Answers come only from the static typed payload served by
 * `/api/chatbot/data` — no DB, no invented content. Honest AI disclosure,
 * page-aware starters, Esc-to-close with focus return, aria-live log.
 */
export function ChatbotWidget({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const [enabled, setEnabled] = useState(true);
  const [botName, setBotName] = useState("RRRTX Assistant");
  const [aboutText, setAboutText] = useState(
    "RRRTX SYSTEMS builds custom ecommerce websites and AI automation systems from scratch for brands that outgrew templates.",
  );
  const [contactText, setContactText] = useState("Discuss Your Project");

  // Static typed payload (settings + site content)
  const [servicesData, setServicesData] = useState<ServiceSummary[]>([]);
  const [pricingData, setPricingData] = useState<PricingSummary[]>([]);
  const [projectsData, setProjectsData] = useState<ProjectSummary[]>([]);
  const [testimonialsData, setTestimonialsData] = useState<TestimonialSummary[]>([]);
  const [blogData, setBlogData] = useState<BlogSummary[]>([]);
  const [contactEmail, setContactEmail] = useState(CONTACT_EMAIL);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "bot",
      text: "Hi — I'm the RRRTX assistant. I answer only from this site's pages: systems, pricing, work, insights, and process. What would you like to know?",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const quickReplies = useMemo(() => startersForPath(pathname), [pathname]);

  useEffect(() => {
    fetch("/api/chatbot/data")
      .then((res) => res.json())
      .then((data) => {
        if (!data) return;
        const settings = data.settings || {};
        if (settings.chatbot_enabled === "false") setEnabled(false);
        if (settings.chatbot_name) setBotName(settings.chatbot_name);
        if (settings.chatbot_welcome) {
          setMessages((current) =>
            current.length === 1 && current[0]?.sender === "bot"
              ? [{ sender: "bot", text: settings.chatbot_welcome }]
              : current,
          );
        }
        if (settings.chatbot_about) setAboutText(settings.chatbot_about);
        if (settings.chatbot_contact_cta) setContactText(settings.chatbot_contact_cta);
        if (settings.contact_email) setContactEmail(settings.contact_email);
        if (Array.isArray(data.services)) setServicesData(data.services);
        if (Array.isArray(data.pricing)) setPricingData(data.pricing);
        if (Array.isArray(data.projects)) setProjectsData(data.projects);
        if (Array.isArray(data.testimonials)) setTestimonialsData(data.testimonials);
        if (Array.isArray(data.blog)) setBlogData(data.blog);
      })
      .catch((err) => console.error("Failed to load chatbot data", err));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  // Focus management: input on open, launcher restored on Esc/close.
  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (pathname && pathname.startsWith("/dashboard")) return null;
  if (!enabled) return null;

  const handleSendMessage = (text: string) => {
    if (!text.trim() || isTyping) return;
    setMessages((prev) => [...prev, { sender: "user", text }]);
    setInputValue("");
    setIsTyping(true);
    window.setTimeout(() => {
      const reply = generateBotResponse(text);
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 450);
  };

  const generateBotResponse = (input: string): ChatMessage => {
    const q = input.toLowerCase().trim();

    // 1 · About
    if (q.includes("about") || q.includes("who are") || q.includes("agency") || q.includes("company") || q.includes("rrrtx")) {
      return {
        sender: "bot",
        text: `${aboutText} We build with custom codebases (using Next.js, Python, and Turso), prioritizing performance and engineering-first lead automation.`,
        links: [
          { label: "Learn More", href: "/about" },
          { label: "Our Pricing", href: "/pricing" },
        ],
      };
    }

    // 2 · Stack
    if (q.includes("stack") || q.includes("tech") || q.includes("framework") || q.includes("language") || q.includes("javascript") || q.includes("typescript") || q.includes("rust") || q.includes("python") || q.includes("next")) {
      return {
        sender: "bot",
        text: "Every layer is selected — never default. Fast, typed, maintainable, owned. Core stack: Next.js, React, TypeScript, Tailwind, GSAP, Lenis, Node.js, Python, Turso, Drizzle, PostgreSQL, Cloudflare, Vercel, GitHub and Stripe — plus JavaScript, Rust, C, Git, SQLite, Docker and more per system.",
        links: [
          { label: "Systems & Engineering", href: "/systems#engineering" },
          { label: "Our Systems", href: "/systems" },
        ],
      };
    }

    // 3 · Pricing (before services so "what does a build cost?" lands here)
    if (q.includes("price") || q.includes("cost") || q.includes("budget") || q.includes("how much") || q.includes("rate") || q.includes("tier") || q.includes("audit") || q.includes("retainer") || q.includes("$250")) {
      let replyText = "We believe in transparent, value-first pricing. Here are our starting rates:\n\n";
      if (pricingData.length > 0) {
        pricingData.forEach((p) => {
          replyText += `• ${p.title} (${p.startingPrice || "Contact Us"}): ${p.description || ""}\n`;
        });
      } else {
        replyText += "• Audit: $250 (credited toward the build)\n• Builds: $2,500 – $8,000\n• Retainer: $300+/month";
      }
      return {
        sender: "bot",
        text: replyText,
        links: [{ label: "Full Price List", href: "/pricing" }],
      };
    }

    // 4 · Process (before portfolio so "how does it work?" lands here)
    if (q.includes("process") || q.includes("timeline") || q.includes("stage") || q.includes("method") || q.includes("how it work") || q.includes("how does it work") || q.includes("how do you work") || (q.includes("how") && q.includes("work"))) {
      return {
        sender: "bot",
        text: "Our process has 4 key milestones:\n\n1. Discovery: Audit your stacks, spot AI options, mapping roadmaps.\n2. Architecture: Creating clean, server-side database & workflow diagrams.\n3. Engineering: Writing clean, secure code with real-time test gates.\n4. Growth Retainer: Ongoing CRO, testing, and system retraining.",
        links: [{ label: "Our Process", href: "/systems#process" }],
      };
    }

    // 5 · Services
    if (q.includes("service") || q.includes("system") || q.includes("automation") || q.includes("agent") || q.includes("build") || q.includes("offer") || q.includes("ecommerce") || q.includes("shopify") || q.includes("ai") || q.includes("bot") || q.includes("desk")) {
      let replyText = "We build custom premium systems. Our primary services include:\n\n";
      if (servicesData.length > 0) {
        servicesData.forEach((s) => {
          replyText += `• ${s.title}: ${s.shortDescription || ""}\n`;
        });
      } else {
        replyText += "• Front Desk (front-desk operations on desk.rrrtx-systems.com)\n• Commerce & Web Systems (custom ecommerce platforms, from $2,500)\n• AI Agents & Automation (Python · Make.com · n8n, from $2,500)";
      }
      return {
        sender: "bot",
        text: replyText,
        links: [{ label: "View Systems", href: "/systems" }],
      };
    }

    // 6 · Work / portfolio
    if (q.includes("portfolio") || q.includes("project") || q.includes("work") || q.includes("client") || q.includes("case study") || q.includes("case") || q.includes("experience") || q.includes("shipped")) {
      let replyText = "We've shipped production-grade software across multiple niches. Here is some of our featured work:\n\n";
      if (projectsData.length > 0) {
        projectsData.forEach((p) => {
          replyText += `• ${p.title} (${p.industry || "Client Work"})\n`;
        });
      } else {
        replyText += "• Custom headless commerce builds with integrated CRM databases\n• Custom AI summarizing pipelines and classification systems";
      }
      return {
        sender: "bot",
        text: replyText,
        links: [{ label: "Explore Our Work", href: "/work" }],
      };
    }

    // 7 · Testimonials
    if (q.includes("testimonial") || q.includes("review") || q.includes("feedback") || q.includes("happy") || q.includes("founder") || q.includes("client say")) {
      if (testimonialsData.length > 0) {
        const first = testimonialsData[0];
        return {
          sender: "bot",
          text: `Here is what our clients say:\n\n"${first.quote}"\n\n— ${first.name}${first.role ? `, ${first.role}` : ""}`,
        };
      }
      return {
        sender: "bot",
        text: "We do not have a published testimonial in the site library right now. You can review current project examples on the Work page instead.",
        links: [{ label: "View Our Work", href: "/work" }],
      };
    }

    // 8 · Insights
    if (q.includes("blog") || q.includes("article") || q.includes("read") || q.includes("insight") || q.includes("guide") || q.includes("latest")) {
      let replyText = "We publish detailed technical insights. Here are some of our articles:\n\n";
      if (blogData.length > 0) {
        blogData.forEach((post) => {
          replyText += `• ${post.title}\n`;
        });
      } else {
        replyText += "• Templates vs Systems: Why themes don't scale.\n• Building autonomous AI lead routers.\n• Conversion Rate Optimization benchmarks.";
      }
      return {
        sender: "bot",
        text: replyText,
        links: [{ label: "Browse Insights", href: "/insights" }],
      };
    }

    // 9 · Contact (honest handoff: locked reply-time line + WhatsApp)
    if (q.includes("contact") || q.includes("email") || q.includes("hire") || q.includes("phone") || q.includes("call") || q.includes("book") || q.includes("reach") || q.includes("reply") || q.includes("whatsapp") || q.includes("hours")) {
      return {
        sender: "bot",
        text: `We reply within 24 hours, Mon–Sat. Fastest is WhatsApp (${WHATSAPP_DISPLAY}); email works too at ${contactEmail}.`,
        links: [
          { label: contactText, href: "/contact" },
          {
            label: "WhatsApp us",
            href: whatsappLink("Hi RRRTX — I'd like to discuss a project."),
          },
        ],
      };
    }

    // Fallback — states scope honestly
    return {
      sender: "bot",
      text: "I answer from this site's content: systems, pricing, work, insights, process, and contact. Ask about any of those — or use the contact page to talk to a human.",
      links: [{ label: contactText, href: "/contact" }],
    };
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <div
          id="rrrtx-guide-panel"
          role="dialog"
          aria-modal="false"
          aria-label={`${botName} — site assistant`}
          className="flex h-[min(560px,calc(100dvh-11rem))] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-lg border border-line bg-paper shadow-[0_16px_48px_-16px_rgba(16,18,16,0.35)]"
        >
          {/* Header — ink bar, brand mark, honest AI chip */}
          <div className="flex items-center gap-3 border-b border-line bg-ink px-4 py-3.5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-paper/20 bg-paper/10"
            >
              <Sparkles className="h-4 w-4 text-green-dark" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-bold text-paper">{botName}</h3>
                <span className="shrink-0 rounded border border-paper/25 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-green-dark">
                  AI
                </span>
              </div>
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.08em] text-paper/70">
                Answers from this site&apos;s pages
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                launcherRef.current?.focus();
              }}
              aria-label="Close assistant"
              className="rounded-md p-2 text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Message log */}
          <div
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            className="flex-1 space-y-3 overflow-y-auto bg-paper p-4"
          >
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "rounded-tr-md bg-ink text-paper"
                      : "rounded-tl-md border border-line bg-paper-2 text-ink"
                  }`}
                >
                  {msg.text}
                  {msg.links && msg.links.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2 border-t border-line pt-2.5">
                      {msg.links.map((link, lIdx) => (
                        <a
                          key={lIdx}
                          href={link.href}
                          target={link.href.startsWith("http") ? "_blank" : "_self"}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-green transition-colors hover:border-ink hover:text-ink"
                        >
                          {link.label}
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <>
                <div role="status" className="sr-only">
                  Assistant is typing
                </div>
                <div aria-hidden="true" className="flex justify-start">
                  <div className="rounded-lg rounded-tl-md border border-line bg-paper-2 px-4 py-3">
                    <span className="flex gap-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-2 [animation-delay:0ms] motion-reduce:animate-none" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-2 [animation-delay:150ms] motion-reduce:animate-none" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-2 [animation-delay:300ms] motion-reduce:animate-none" />
                    </span>
                  </div>
                </div>
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Page-aware starters */}
          <div
            aria-label="Suggested questions"
            className="flex flex-wrap gap-1.5 border-t border-line bg-paper px-3 py-2.5"
          >
            {quickReplies.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => handleSendMessage(reply)}
                className="rounded-md border border-line bg-paper px-2.5 py-1 text-xs text-ink-2 transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
              >
                {reply}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="flex gap-2 border-t border-line bg-paper-2 p-3"
          >
            <label htmlFor="rrrtx-guide-input" className="sr-only">
              Ask the RRRTX assistant
            </label>
            <input
              id="rrrtx-guide-input"
              name="question"
              type="text"
              ref={inputRef}
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="Ask about systems, pricing, work…"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-md border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-2 focus:border-green focus:outline-none focus:ring-2 focus:ring-green/25"
            />
            <button
              type="submit"
              aria-label="Send question"
              disabled={!inputValue.trim() || isTyping}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-ink text-paper transition-colors hover:bg-ink-2 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* AI disclosure footer */}
          <div className="flex items-center justify-center gap-1.5 border-t border-line bg-paper-2 px-4 py-2">
            <ShieldCheck className="h-3 w-3 text-green" aria-hidden="true" />
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-ink-2">
              AI assistant · answers from site content · no personal data
            </span>
          </div>
        </div>
      )}

      {/* Launcher — the single floating action (WhatsApp lives in contact + footer) */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close RRRTX assistant" : "Ask RRRTX — Open RRRTX assistant"}
        aria-expanded={isOpen}
        aria-controls="rrrtx-guide-panel"
        className="inline-flex h-12 items-center gap-2 rounded-full border border-ink bg-paper px-4 text-ink shadow-[0_8px_24px_-8px_rgba(16,18,16,0.35)] transition-colors duration-200 hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
      >
        {isOpen ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <span className="h-2 w-2 rounded-full bg-green" aria-hidden="true" />
        )}
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em]">
          {isOpen ? "Close" : "Ask RRRTX"}
        </span>
      </button>
    </div>
  );
}
