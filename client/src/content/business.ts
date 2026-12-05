import type { Fact, OnlineFormat } from './types';

/**
 * Central business information. Update `status` to 'confirmed' and add `value`
 * only when the owner has supplied the fact. See docs/CONTENT_REQUIREMENTS.md.
 * Contact numbers can also be set by environment variables (ANTARANG_WHATSAPP_NUMBER, ANTARANG_PHONE, ANTARANG_EMAIL).
 */
export type Business = {
  name: Fact<string>;
  shortName: Fact<string>;
  /** Meaning of the word "Antarang": intentionally pending (owner decision 2026-12-06). */
  nameMeaning: Fact<string>;
  description: Fact<string>;
  phone: Fact<string>;
  whatsapp: Fact<string>;
  email: Fact<string>;
  address: Fact<{ line1: string; line2?: string; city: string; region: string; postalCode: string; country: string }>;
  mapEmbedUrl: Fact<string>;
  mapLink: Fact<string>;
  directions: Fact<string>;
  openingHours: Fact<string[]>;
  instagram: Fact<string>;
  facebook: Fact<string>;
  youtube: Fact<string>;
  googleBusinessProfile: Fact<string>;
  onlineFormats: Fact<OnlineFormat[]>;
  onlinePlatform: Fact<string>;
  trialOffer: Fact<{ title: string; detail: string; terms?: string }>;
  cancellationPolicy: Fact<string>;
  studioFacilities: Fact<string[]>;
  serviceArea: Fact<string>;
  siteUrl: Fact<string>;
};

const pending = <T>(note?: string): Fact<T> => ({ status: 'pending', note });

export const business: Business = {
  name: { status: 'confirmed', value: 'Antarang Yoga Classes' },
  shortName: { status: 'confirmed', value: 'Antarang' },
  nameMeaning: pending('Owner to confirm the intended meaning before it is published.'),
  description: pending(),
  phone: pending(),
  whatsapp: pending(),
  email: pending(),
  address: pending(),
  mapEmbedUrl: pending(),
  mapLink: pending(),
  directions: pending(),
  openingHours: pending(),
  instagram: pending(),
  facebook: pending(),
  youtube: pending(),
  googleBusinessProfile: pending(),
  onlineFormats: { status: 'confirmed', value: ['live-group', 'live-1to1', 'on-demand'] },
  onlinePlatform: pending('Live classes run on Zoom or Google Meet; owner to confirm which.'),
  trialOffer: pending(),
  cancellationPolicy: pending(),
  studioFacilities: pending(),
  serviceArea: pending(),
  siteUrl: pending(),
};

export function isConfirmed<T>(fact: Fact<T>): fact is { status: 'confirmed'; value: T } {
  return fact.status === 'confirmed' && fact.value !== undefined;
}

export function factValue<T>(fact: Fact<T>): T | undefined {
  return isConfirmed(fact) ? fact.value : undefined;
}
