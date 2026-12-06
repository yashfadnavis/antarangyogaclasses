import { env, siteUrl } from './_lib/env.js';
import { clientIp, handle, hashIp, json, methodNotAllowed, rateLimit, readJson } from './_lib/http.js';
import { parseEnquiry } from './_lib/enquiry-schema.js';
import { createEnquiry } from './_lib/enquiries.js';
import { sendEnquiryEmail } from './_lib/mail.js';

/** POST /api/enquiries: public contact / booking-request form. */
export const POST = handle(async (req) => {
  const body = await readJson(req);
  const parsed = parseEnquiry(body);

  // Spam: look successful to bots, store nothing, count nothing.
  if (!parsed.ok && parsed.spam) return json({ id: null }, 201);
  if (!parsed.ok) return json({ error: 'Please check the highlighted fields.', errors: parsed.errors }, 400);

  const ipHash = hashIp(clientIp(req));
  await rateLimit(`enquiry:${ipHash}`, env().ENQUIRY_RATE_LIMIT_MAX, 10 * 60_000, 'Too many requests. Please wait a few minutes and try again, or contact us directly.');

  const result = await createEnquiry(parsed.data, ipHash);
  if (result.duplicate) return json({ id: result.id, duplicate: true }, 200);

  const mail = await sendEnquiryEmail(parsed.data, result.id, `${siteUrl(req)}/admin/enquiries?open=${result.id}`);
  return json({ id: result.id, emailed: mail.sent }, 201);
});

export const GET = () => methodNotAllowed();
