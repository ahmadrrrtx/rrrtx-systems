export const SITE_URL = "https://rrrtx-systems.com";
export const SITE_NAME = "RRRTX SYSTEMS";

/**
 * Local contact channel. The number is displayed on local landing pages and
 * the contact page, and is referenced by the Organization schema so that Name/
 * Phone consistency (NAP) holds between the website and the Google Business
 * Profile. Keep this in sync with the GBP phone number.
 */
export const WHATSAPP_NUMBER = "923137781543"; // +92 313 778 1543, Pakistan
export const WHATSAPP_DISPLAY = "+92 313 778 1543";
export const WHATSAPP_TEL = "+923137781543";
export const CONTACT_EMAIL = "hello@rrrtx-systems.com";

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
