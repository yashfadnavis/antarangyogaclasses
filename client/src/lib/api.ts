import type { EnquiryForm, FieldErrors } from './validation';

const SERVER_URL = import.meta.env.ANTARANG_SERVER_URL ?? '';

export type SubmitResult =
  | { kind: 'success'; duplicate: boolean }
  | { kind: 'invalid'; errors: FieldErrors; message: string }
  | { kind: 'rate-limited'; message: string }
  | { kind: 'unavailable'; message: string }
  | { kind: 'network'; message: string };

export async function submitEnquiry(
  form: EnquiryForm,
  meta: { elapsedMs: number; website: string; source: string },
  signal?: AbortSignal,
): Promise<SubmitResult> {
  const body = {
    ...form,
    email: form.email || undefined,
    onlineFormat: form.format === 'online' ? form.onlineFormat || undefined : undefined,
    preferredTime: form.preferredTime || undefined,
    startDate: form.startDate || undefined,
    program: form.program || undefined,
    message: form.message || undefined,
    ...meta,
  };

  let res: Response;
  try {
    res = await fetch(`${SERVER_URL}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    return { kind: 'network', message: 'We could not reach our server. Please check your connection and try again.' };
  }

  const data = (await res.json().catch(() => ({}))) as { duplicate?: boolean; errors?: FieldErrors; error?: string };

  if (res.status === 201 || res.status === 200) return { kind: 'success', duplicate: Boolean(data.duplicate) };
  if (res.status === 400) return { kind: 'invalid', errors: data.errors ?? {}, message: data.error ?? 'Please check the highlighted fields.' };
  if (res.status === 413) return { kind: 'invalid', errors: { message: data.error }, message: data.error ?? 'Your message is too long.' };
  if (res.status === 429) return { kind: 'rate-limited', message: data.error ?? 'Too many requests. Please wait a few minutes and try again.' };
  return { kind: 'unavailable', message: data.error ?? 'Our enquiry system is temporarily unavailable. Please try again shortly.' };
}
