import type { Request, Response } from 'express';
import { parseEnquiry } from '../validators/enquiry.js';
import { createEnquiry } from '../services/enquiries.js';

export async function postEnquiry(req: Request, res: Response): Promise<void> {
  const parsed = parseEnquiry(req.body);

  if (!parsed.ok && parsed.spam) {
    // Look successful to bots; store nothing.
    res.status(201).json({ id: null });
    return;
  }
  if (!parsed.ok) {
    res.status(400).json({ error: 'Please check the highlighted fields.', errors: parsed.errors });
    return;
  }

  const result = await createEnquiry(parsed.data, req.ip);
  if (result.duplicate) {
    res.status(200).json({ id: result.id, duplicate: true });
    return;
  }
  res.status(201).json({ id: result.id });
}
