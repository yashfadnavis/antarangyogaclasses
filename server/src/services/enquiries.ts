import { createHash } from 'node:crypto';
import { env } from '../config/env.js';
import { Enquiry } from '../models/Enquiry.js';
import type { EnquiryInput } from '../validators/enquiry.js';
import { notifyNewEnquiry } from './notify.js';

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

export function hashIp(ip: string | undefined): string | undefined {
  if (!ip) return undefined;
  return createHash('sha256').update(`${env.IP_HASH_SALT}:${ip}`).digest('hex');
}

export type CreateResult = { id: string; duplicate: false } | { id: string; duplicate: true };

export async function createEnquiry(data: EnquiryInput, ip?: string): Promise<CreateResult> {
  const since = new Date(Date.now() - DUPLICATE_WINDOW_MS);
  const existing = await Enquiry.findOne({ phone: data.phone, format: data.format, createdAt: { $gte: since } })
    .select('_id')
    .lean();
  if (existing) return { id: String(existing._id), duplicate: true };

  const doc = await Enquiry.create({ ...data, ipHash: hashIp(ip) });
  const id = String(doc._id);
  void notifyNewEnquiry(data, id);
  return { id, duplicate: false };
}
