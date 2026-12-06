import { z } from 'zod';

export const FORMATS = ['studio', 'online'] as const;
export const ONLINE_FORMATS = ['live-group', 'live-1to1', 'on-demand', 'not-sure'] as const;
export const PREFERRED_TIMES = ['morning', 'afternoon', 'evening', 'weekend', 'flexible'] as const;
export const INTENTS = ['trial', 'enquiry', 'registration'] as const;

/** Minimum time a human needs to fill the form; faster submissions are treated as bots. */
export const MIN_ELAPSED_MS = 2500;

const LIMITS = { name: 80, email: 120, program: 80, message: 1500, source: 200 } as const;

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Trim, drop control characters and cap length. Text is stored inert and only ever rendered as text. */
export function clean(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.replace(CONTROL_CHARS, '').trim().slice(0, max);
  return v.length ? v : undefined;
}

/**
 * Normalise to E.164-style "+<digits>".
 * Bare 10-digit Indian mobiles (starting 6–9, optional leading 0) get +91.
 */
export function normalisePhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^[+\d\s().-]+$/.test(trimmed)) return null;
  const hasPlus = trimmed.startsWith('+');
  let digits = trimmed.replace(/\D/g, '');
  if (!hasPlus) {
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
    if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  }
  if (digits.length < 8 || digits.length > 15) return null;
  return `+${digits}`;
}

const optionalText = (max: number) =>
  z.preprocess((v) => clean(v, max), z.string().optional());

const schema = z
  .object({
    name: z.preprocess((v) => clean(v, LIMITS.name), z.string({ error: 'Please tell us your name.' }).min(2, 'Please tell us your name.')),
    phone: z.preprocess(
      (v) => (v == null || v === '' ? undefined : normalisePhone(v) ?? 'INVALID'),
      z
        .string({ error: 'Please enter your phone number.' })
        .refine((v) => v !== 'INVALID', 'Please enter a valid phone number, e.g. 98765 43210 or +44 7700 900123.'),
    ),
    email: z.preprocess(
      (v) => clean(v, LIMITS.email)?.toLowerCase(),
      z.email('Please enter a valid email address, or leave it empty.').optional(),
    ),
    format: z.enum(FORMATS, { error: 'Please choose Studio or Online.' }),
    onlineFormat: z.enum(ONLINE_FORMATS, { error: 'Please choose how you would like to practise online.' }).optional(),
    program: optionalText(LIMITS.program),
    preferredTime: z.enum(PREFERRED_TIMES, { error: 'Please choose a preferred time.' }).optional(),
    startDate: z.preprocess(
      (v) => (typeof v === 'string' && v ? v : undefined),
      z.iso.date('Please choose a valid date.').optional(),
    ),
    intent: z.enum(INTENTS).optional().default('enquiry'),
    message: optionalText(LIMITS.message),
    consent: z.literal(true, { error: 'Please agree so we can contact you.' }),
    source: optionalText(LIMITS.source),
  })
  .superRefine((d, ctx) => {
    if (d.format === 'online' && !d.onlineFormat) {
      ctx.addIssue({ code: 'custom', path: ['onlineFormat'], message: 'Please choose how you would like to practise online.' });
    }
    if (d.format === 'studio') d.onlineFormat = undefined;
  });

export type EnquiryInput = z.infer<typeof schema>;

export type ParseResult =
  | { ok: true; data: EnquiryInput }
  | { ok: false; errors: Record<string, string>; spam?: boolean };

export function parseEnquiry(body: unknown): ParseResult {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

  // Spam traps: hidden honeypot field + minimum fill time.
  const honeypot = typeof b.website === 'string' && b.website.trim() !== '';
  const elapsed = typeof b.elapsedMs === 'number' ? b.elapsedMs : Number(b.elapsedMs);
  if (honeypot || !Number.isFinite(elapsed) || elapsed < MIN_ELAPSED_MS) {
    return { ok: false, errors: {}, spam: true };
  }

  const result = schema.safeParse(b);
  if (result.success) return { ok: true, data: result.data };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    errors[key] ??= issue.message;
  }
  return { ok: false, errors };
}
