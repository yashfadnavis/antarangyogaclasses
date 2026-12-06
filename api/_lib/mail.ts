import { Resend } from 'resend';
import { env } from './env.js';
import { theme } from './theme.js';
import type { EnquiryInput } from './enquiry-schema.js';

let resend: Resend | null | undefined;
function client(): Resend | null {
  if (resend === undefined) resend = env().RESEND_API_KEY ? new Resend(env().RESEND_API_KEY) : null;
  return resend;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export type MailResult = { sent: boolean; reason?: string };

/** Emails the studio about a new enquiry via Resend. Never throws: a failed email must not lose the enquiry (it is already saved). */
export async function sendEnquiryEmail(e: EnquiryInput, id: string, adminUrl?: string): Promise<MailResult> {
  const r = client();
  const { ENQUIRY_FROM_EMAIL: from, ENQUIRY_NOTIFY_EMAIL: to } = env();
  if (!r || !from || !to) {
    console.info(`[mail] Resend not configured; enquiry ${id} saved without email.`);
    return { sent: false, reason: 'not-configured' };
  }
  const rows: [string, string | undefined][] = [
    ['Name', e.name],
    ['Phone', e.phone],
    ['Email', e.email],
    ['Wants to', e.intent === 'trial' ? 'Try a class' : e.intent === 'registration' ? 'Join regular classes' : 'Ask a question'],
    ['Where', e.format === 'online' ? `Online${e.onlineFormat ? ` (${e.onlineFormat})` : ''}` : 'Studio'],
    ['Program', e.program],
    ['Preferred time', e.preferredTime],
    ['Start date', e.startDate],
    ['Page', e.source],
  ];
  const present = rows.filter(([, v]) => v);
  const html = `<div style="font-family:system-ui,sans-serif;color:${theme.ink};max-width:560px">
<h2 style="font-weight:500;color:${theme.brandInk};margin:0 0 16px">New enquiry from ${esc(e.name)}</h2>
<table style="border-collapse:collapse;width:100%">${present
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:${theme.inkSoft};vertical-align:top">${k}</td><td style="padding:6px 0">${esc(String(v))}</td></tr>`)
    .join('')}</table>
${e.message ? `<p style="margin:16px 0 4px;color:${theme.inkSoft}">Message</p><p style="white-space:pre-wrap;margin:0">${esc(e.message)}</p>` : ''}
<p style="margin-top:24px"><a href="tel:${esc(e.phone)}" style="color:${theme.brandInk}">Call ${esc(e.phone)}</a> · <a href="https://wa.me/${e.phone.replace(/\D/g, '')}" style="color:${theme.brandInk}">WhatsApp</a>${adminUrl ? ` · <a href="${esc(adminUrl)}" style="color:${theme.brandInk}">Open in admin</a>` : ''}</p>
</div>`;
  const textBody = [...present.map(([k, v]) => `${k}: ${v}`), e.message ? `\nMessage:\n${e.message}` : '', `\nReference: ${id}`].join('\n');
  try {
    const { error } = await r.emails.send({
      from,
      to: to.split(',').map((s) => s.trim()),
      replyTo: e.email || undefined,
      subject: `New enquiry: ${e.name} (${e.format === 'online' ? 'Online' : 'Studio'})`,
      html,
      text: textBody,
      tags: [{ name: 'type', value: 'enquiry' }],
    });
    if (error) {
      console.error('[mail] Resend error:', error.message);
      return { sent: false, reason: error.message };
    }
    return { sent: true };
  } catch (err) {
    console.error('[mail] Resend failed:', (err as Error).message);
    return { sent: false, reason: 'error' };
  }
}
