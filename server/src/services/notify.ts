import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';
import type { EnquiryInput } from '../validators/enquiry.js';

let transporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  if (!env.SMTP_HOST || !env.NOTIFY_EMAIL) return (transporter = null);
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: env.SMTP_PORT === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  });
  return transporter;
}

/** Optional email alert to the studio. Never throws: a failed alert must not fail the enquiry. */
export async function notifyNewEnquiry(e: EnquiryInput, id: string): Promise<void> {
  const t = getTransporter();
  if (!t) return;
  const lines = [
    `New ${e.intent} enquiry (${e.format}${e.onlineFormat ? ` / ${e.onlineFormat}` : ''})`,
    `Name: ${e.name}`,
    `Phone: ${e.phone}`,
    e.email && `Email: ${e.email}`,
    e.program && `Program: ${e.program}`,
    e.preferredTime && `Preferred time: ${e.preferredTime}`,
    e.startDate && `Start date: ${e.startDate}`,
    e.message && `\nMessage:\n${e.message}`,
    `\nReference: ${id}`,
  ].filter(Boolean);
  try {
    await t.sendMail({
      from: env.SMTP_FROM ?? env.SMTP_USER,
      to: env.NOTIFY_EMAIL,
      subject: `Antarang enquiry: ${e.name} (${e.format})`,
      text: lines.join('\n'),
    });
  } catch (err) {
    console.error('[notify] email alert failed:', (err as Error).message);
  }
}
