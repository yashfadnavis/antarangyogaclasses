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
  geo: Fact<{ lat: number; lng: number }>;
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
  phone: { status: 'confirmed', value: '+91 97534 29675' },
  // Same number as the phone (owner shared one number for the site, 2026-12-06).
  whatsapp: { status: 'confirmed', value: '+91 97534 29675' },
  email: pending(),
  address: {
    status: 'confirmed',
    value: {
      line1: 'Ramayan Complex, 18 JR MIG',
      line2: 'Gautam Nagar, Govindpura',
      city: 'Bhopal',
      region: 'Madhya Pradesh',
      postalCode: '462023',
      country: 'IN',
    },
  },
  // Exact pin and Google Business Profile listing, from the owner's Google Maps link (2026-12-14).
  geo: { status: 'confirmed', value: { lat: 23.2366195, lng: 77.4370673 } },
  mapEmbedUrl: {
    status: 'confirmed',
    value: 'https://maps.google.com/maps?q=23.2366195,77.4370673&z=18&output=embed',
  },
  mapLink: {
    status: 'confirmed',
    value: 'https://maps.google.com/?cid=15552359940454419072',
  },
  directions: pending(),
  openingHours: pending(),
  instagram: pending(),
  facebook: pending(),
  youtube: pending(),
  googleBusinessProfile: { status: 'confirmed', value: 'https://maps.google.com/?cid=15552359940454419072' },
  onlineFormats: { status: 'confirmed', value: ['live-group', 'live-1to1', 'on-demand'] },
  onlinePlatform: pending('Live classes run on Zoom or Google Meet; owner to confirm which.'),
  trialOffer: pending(),
  cancellationPolicy: pending(),
  studioFacilities: pending(),
  serviceArea: { status: 'confirmed', value: 'Bhopal' },
  siteUrl: pending(),
};

export function isConfirmed<T>(fact: Fact<T>): fact is { status: 'confirmed'; value: T } {
  return fact.status === 'confirmed' && fact.value !== undefined;
}

export function factValue<T>(fact: Fact<T>): T | undefined {
  return isConfirmed(fact) ? fact.value : undefined;
}
