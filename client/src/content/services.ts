/**
 * Services offered in Bhopal (owner's list, 2026-12-06). Shown on the home page and /services.
 * Wording avoids medical claims: yoga supports, never replaces, medical care.
 */
export type Service = {
  slug: string;
  title: string;
  /** One or two sentences for cards. */
  summary: string;
  /** Longer copy for the services page. */
  detail: string;
  /** Who it suits, as short phrases. */
  forWhom: string[];
  /** Confirmed fee wording, if the owner has given one. */
  fee?: string;
  image: string;
  /** Prefills the enquiry form's program field. */
  enquiryLabel: string;
  format?: 'studio' | 'online';
};

export const services: Service[] = [
  {
    slug: 'yoga-for-back-pain',
    title: 'Yoga for Back Pain',
    summary: 'Gentle, guided sessions that ease stiffness, strengthen your core and improve posture, one careful step at a time.',
    detail:
      'Long hours at a desk, on a two-wheeler or on your feet take a toll on the back. These sessions use slow, supported postures, core strengthening and breathing to ease stiffness and build a stronger, better-aligned spine. Every movement is adapted to how your back feels on the day.',
    forWhom: ['Desk workers and drivers', 'Stiffness in the lower or upper back', 'Anyone rebuilding strength after a break'],
    image: 'service-back-pain',
    enquiryLabel: 'Yoga for Back Pain',
  },
  {
    slug: 'diabetes-yoga',
    title: 'Diabetes Yoga',
    summary: 'Regular, steady practice with breathing and relaxation that supports an active routine alongside your medical care.',
    detail:
      'A consistent, moderate routine of postures, pranayama and relaxation that fits into daily life. The practice supports an active lifestyle and helps manage stress, and it is planned around your energy levels. Continue your medication and doctor’s advice as usual.',
    forWhom: ['Adults living with type 2 diabetes', 'People told to be more active', 'Anyone wanting a gentle daily routine'],
    image: 'service-diabetes',
    enquiryLabel: 'Diabetes Yoga',
  },
  {
    slug: 'personal-yoga-trainer-at-home',
    title: 'Personal Yoga Trainer at Home',
    summary: 'A dedicated trainer comes to your home in Bhopal and builds every session around your goals, health and schedule.',
    detail:
      'One-to-one sessions at your home, at a time that suits you. Your trainer plans each session around your goals, whether that is flexibility, weight loss, back care, stress or simply staying active, and adjusts it as you progress.',
    forWhom: ['Busy professionals', 'Seniors who prefer practising at home', 'Anyone wanting personal attention'],
    fee: '₹10,000 to ₹20,000 per month, depending on what you need',
    image: 'service-home-trainer',
    enquiryLabel: 'Personal Yoga Trainer at Home',
  },
  {
    slug: 'weight-loss-yoga',
    title: 'Weight Loss Yoga',
    summary: 'Energising group classes for women that build strength, stamina and healthy habits that last.',
    detail:
      'Dynamic sequences, strength-building holds and breathing that raise your energy and build stamina, in a supportive group of women. Steady attendance, alongside sensible eating, is what makes the difference, and the group helps you keep showing up.',
    forWhom: ['Women wanting to lose weight steadily', 'Beginners who want a group to keep them going', 'Anyone building fitness'],
    fee: '₹2,000 per month for the group class',
    image: 'service-weight-loss',
    enquiryLabel: 'Weight Loss Yoga (group class for women)',
    format: 'studio',
  },
  {
    slug: 'kids-yoga',
    title: 'Kids Yoga',
    summary: 'Playful classes that build focus, flexibility and confidence, and give children a calm way to let off steam.',
    detail:
      'Animal poses, balancing games, breathing and short relaxations keep children engaged while they build strength, flexibility and concentration. Classes are fun first, with plenty of encouragement.',
    forWhom: ['School-age children', 'Children who find it hard to settle', 'Parents wanting a screen-free activity'],
    image: 'service-kids',
    enquiryLabel: 'Kids Yoga',
  },
  {
    slug: 'yoga-for-stress-management',
    title: 'Yoga for Stress Management',
    summary: 'Breathing, relaxation and calm movement to help you unwind, sleep better and feel steadier through the week.',
    detail:
      'Slow movement, pranayama and guided relaxation give your nervous system a chance to settle. You learn simple techniques you can use at home or at work whenever the day gets heavy.',
    forWhom: ['Working professionals', 'Students under exam pressure', 'Anyone who sleeps poorly or feels on edge'],
    image: 'service-stress',
    enquiryLabel: 'Yoga for Stress Management',
  },
];
