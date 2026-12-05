export type WhatsAppContext = {
  format?: 'studio' | 'online';
  program?: string;
  intent?: 'trial' | 'enquiry' | 'registration';
};

const digitsOf = (n: string) => n.replace(/\D/g, '');

/** wa.me needs a full international number: 8–15 digits, no leading zero. */
export function isValidWhatsApp(number: string | undefined | null): boolean {
  if (!number || !/^[+\d\s().-]+$/.test(number)) return false;
  const d = digitsOf(number);
  return d.length >= 10 && d.length <= 15 && !d.startsWith('0');
}

export function whatsAppMessage({ format, program, intent }: WhatsAppContext): string {
  const want = intent === 'trial' ? 'book a trial class' : intent === 'registration' ? 'register' : 'know more';
  const where =
    format === 'studio' ? 'physical yoga classes at the studio' : format === 'online' ? 'online yoga classes' : 'your yoga classes';
  const parts = [`Hello Antarang, I would like to ${want} for ${where}.`];
  if (program) parts.push(`I'm interested in ${program}.`);
  parts.push('Please share the available programs and timings.');
  return parts.join(' ');
}

export function buildWhatsAppLink(ctx: WhatsAppContext & { number: string | undefined | null }): string | null {
  if (!isValidWhatsApp(ctx.number)) return null;
  return `https://wa.me/${digitsOf(ctx.number!)}?text=${encodeURIComponent(whatsAppMessage(ctx))}`;
}
