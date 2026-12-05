/** Client-side mirror of server/src/validators/enquiry.ts. The server remains the authority. */
export type EnquiryForm = {
  name: string;
  phone: string;
  email: string;
  format: '' | 'studio' | 'online';
  onlineFormat: '' | 'live-group' | 'live-1to1' | 'on-demand' | 'not-sure';
  program: string;
  preferredTime: '' | 'morning' | 'afternoon' | 'evening' | 'weekend' | 'flexible';
  startDate: string;
  intent: 'trial' | 'enquiry' | 'registration';
  message: string;
  consent: boolean;
};

export type FieldErrors = Partial<Record<keyof EnquiryForm, string>>;

export function phoneIsValid(raw: string): boolean {
  const t = raw.trim();
  if (!/^[+\d\s().-]+$/.test(t)) return false;
  let d = t.replace(/\D/g, '');
  if (!t.startsWith('+')) {
    if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    if (d.length === 10 && /^[6-9]/.test(d)) return true;
  }
  return d.length >= 8 && d.length <= 15;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateField(name: keyof EnquiryForm, f: EnquiryForm): string | undefined {
  switch (name) {
    case 'name':
      return f.name.trim().length < 2 ? 'Please tell us your name.' : undefined;
    case 'phone':
      if (!f.phone.trim()) return 'Please enter your phone number.';
      return phoneIsValid(f.phone) ? undefined : 'Please enter a valid phone number, e.g. 98765 43210 or +44 7700 900123.';
    case 'email':
      return f.email.trim() && !EMAIL.test(f.email.trim()) ? 'Please enter a valid email address, or leave it empty.' : undefined;
    case 'format':
      return f.format ? undefined : 'Please choose Studio or Online.';
    case 'onlineFormat':
      return f.format === 'online' && !f.onlineFormat ? 'Please choose how you would like to practise online.' : undefined;
    case 'consent':
      return f.consent ? undefined : 'Please agree so we can contact you.';
    case 'message':
      return f.message.length > 1500 ? 'Please keep your message under 1,500 characters.' : undefined;
    default:
      return undefined;
  }
}

export function validateAll(f: EnquiryForm): FieldErrors {
  const keys: (keyof EnquiryForm)[] = ['name', 'phone', 'email', 'format', 'onlineFormat', 'message', 'consent'];
  const errors: FieldErrors = {};
  for (const k of keys) {
    const e = validateField(k, f);
    if (e) errors[k] = e;
  }
  return errors;
}
