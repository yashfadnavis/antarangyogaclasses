import { business, factValue } from '../content/business';

/**
 * NAP (Name, Address, Phone): the single source for how the business name, address and phone
 * appear anywhere on the site, in structured data and in FAQ answers. Local SEO needs these to be
 * character-for-character identical everywhere, and identical to the Google Business Profile.
 * Never type the address or phone into a component: use these values.
 */
const a = factValue(business.address);
const phone = factValue(business.phone);

export const NAP = {
  name: factValue(business.name) ?? 'Antarang Yoga Classes',
  /** One-line address, exactly as on the Google Business Profile. */
  address: a ? `${[a.line1, a.line2, a.city].filter(Boolean).join(', ')}, ${a.region} ${a.postalCode}` : undefined,
  /** Address split for display on several lines (same words, same order). */
  addressLines: a ? [a.line1, a.line2, `${a.city}, ${a.region} ${a.postalCode}`].filter(Boolean) as string[] : [],
  /** Phone, always shown in this one format. */
  phone,
  phoneHref: phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : undefined,
} as const;
