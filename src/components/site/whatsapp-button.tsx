import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/site-config";

/**
 * Site-wide floating WhatsApp entry point (plan P5). The number has a single
 * source of truth in `site-config` — wa.me link, display string, and tel: all
 * derive from it.
 */
export function WhatsappButton() {
  return (
    <aside
      aria-label="WhatsApp contact"
      className="fixed bottom-5 right-5 z-40"
    >
      <a
        href={whatsappLink("Assalam o Alaikum! I want to discuss a project with RRRTX Systems.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp — ${WHATSAPP_DISPLAY}`}
        className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-green text-paper shadow-[0_8px_24px_-8px_rgba(11,122,85,0.6)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
      >
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.74.099-.27.297-1.045.866-1.279 1.045-.247.198-.492.22-.734.074-.247-.148-1.045-.384-1.99-1.229-.74-.622-1.238-1.388-1.385-1.634-.148-.247-.016-.38.109-.505.112-.11.247-.297.371-.446.124-.149.165-.247.247-.415.082-.165.041-.31-.021-.436-.062-.124-.553-1.345-.76-1.84-.202-.484-.406-.419-.553-.427l-.047-.009c-.165 0-.436.062-.665.31-.229.247-.875.855-.875 2.082 0 1.228.897 2.415 1.02 2.579.124.165 1.758 2.684 4.258 3.766.593.26 1.055.414 1.414.53.595.188 1.136.161 1.563.098.476-.071 1.466-.602 1.671-1.183.205-.58.205-1.076.144-1.181-.062-.105-.229-.165-.476-.297zM12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884zm8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
      </svg>
      </a>
    </aside>
  );
}
