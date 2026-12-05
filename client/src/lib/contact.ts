import { business, factValue } from '../content/business';
import { buildWhatsAppLink, isValidWhatsApp, type WhatsAppContext } from './whatsapp';

const env = import.meta.env;

/** Contact channels: environment variables override the content file; invalid values are ignored. */
export const contact = {
  whatsapp: isValidWhatsApp(env.ANTARANG_WHATSAPP_NUMBER) ? env.ANTARANG_WHATSAPP_NUMBER : factValue(business.whatsapp),
  phone: env.ANTARANG_PHONE || factValue(business.phone),
  email: env.ANTARANG_EMAIL || factValue(business.email),
};

export const hasWhatsApp = isValidWhatsApp(contact.whatsapp);

export function whatsAppHref(ctx: WhatsAppContext = {}): string | null {
  return buildWhatsAppLink({ number: contact.whatsapp, ...ctx });
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
