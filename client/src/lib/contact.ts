import { business, factValue } from '../content/business';
import { buildWhatsAppLink, isValidWhatsApp, type WhatsAppContext } from './whatsapp';

const env = import.meta.env;

/** Contact channels: environment variables override the content file; invalid values are ignored. */
export const contact = {
  whatsapp: isValidWhatsApp(env.ANTARANG_WHATSAPP_NUMBER) ? env.ANTARANG_WHATSAPP_NUMBER : factValue(business.whatsapp),
  // NAP: the confirmed business phone always wins, so the number has one format everywhere.
  phone: factValue(business.phone) ?? env.ANTARANG_PHONE,
  email: env.ANTARANG_EMAIL || factValue(business.email),
};

export const hasWhatsApp = isValidWhatsApp(contact.whatsapp);

export function whatsAppHref(ctx: WhatsAppContext = {}): string | null {
  return buildWhatsAppLink({ number: contact.whatsapp, ...ctx });
}

export const telHref =(phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
