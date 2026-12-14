import { NAP } from '../lib/nap';
import { getImage, slotsWithPrefix } from './images';
import type { FaqItem, GalleryItem, Instructor, PricePlan, Program, ScheduleSlot, Testimonial } from './types';

/*
 * CONFIRMED CONTENT ONLY.
 * Add real programs, timetable, prices, instructors and testimonials here with status 'confirmed'.
 * Until the owner supplies them these lists stay empty and the site shows honest "being finalised" states.
 */

export const programs: Program[] = [];
export const schedule: ScheduleSlot[] = [];
export const pricing: PricePlan[] = [];
// From the owner's Google Business Profile description and their message of 2026-12-14.
export const instructors: Instructor[] = [
  {
    status: 'confirmed',
    id: 'megha-fadnavis',
    name: 'Megha Fadnavis',
    role: 'Founder · Meditation expert and wellness trainer',
    intro: [
      'Megha founded Antarang Yoga Classes in Gautam Nagar, near MP Nagar, and has been teaching yoga for more than 16 years. She leads the group classes and the meditation practice.',
      'Alongside yoga she teaches several forms of meditation: Nadabrahma, dynamic meditation, Kundalini meditation and Swara meditation. Students know her for the personal attention she gives each person, adjusting every practice to their ability and needs.',
    ],
    qualifications: [],
    experienceYears: 16,
    image: { slot: 'instructor-megha' },
  },
  {
    status: 'confirmed',
    id: 'yash-fadnavis',
    name: 'Yash Fadnavis',
    role: 'Yoga instructor · One-to-one personal training',
    intro: [
      'Yash specialises in one-to-one personal training, at home and online, shaped around what your body needs: yoga for back pain, yoga for diabetes, heart health yoga and yoga for senior citizens.',
      'He also teaches pranayama, including Mool and Sheetali pranayama, so breathing practice becomes part of your routine.',
    ],
    qualifications: [],
    image: { slot: 'instructor-lead' },
  },
];
/**
 * Reviews from our Google Business Profile (owner request, 2026-12-06). To publish one, paste the
 * reviewer's name and review text exactly as on Google and set status to 'confirmed'.
 * Until then the live site hides the section; development shows labelled placeholders.
 */
export const testimonials: Testimonial[] = [
  // Copied word for word from the Google Business Profile (owner's screenshots, 2026-12-06).
  // Areas were assigned by the owner, one different Bhopal locality per review.
  {
    id: 'gmb-akanksha-robinson',
    status: 'confirmed',
    name: 'Akanksha Robinson',
    date: '25 Jun 2024',
    quote:
      'I am attending yoga sessions by Megha Mam. She is very friendly, polite and a bubbly person. She teaches us yoga according to our ability and requirements. She gives each one personal attention. I was suffering from brain fever few years back but yoga and meditation really changed my life and helped me cure my mind and body.The aura here is soo soothing. Would recommend everyone to join the classes who want to change their lives from yoga.😇',
    rating: 5,
    area: 'Arera Colony, Bhopal',
    source: 'google',
    permissionConfirmed: true,
  },
  {
    id: 'gmb-lamba-hs',
    status: 'confirmed',
    name: 'Lamba HS',
    date: '13 Jun 2024',
    quote:
      'Megha mam is a very pleasant person, dedicated to her work. She takes great pain in teaching the different asans of yoga for each person individually. Is very persistent in her approach and guides you very well. I have gained immensely from guidance. Wish her all the best.',
    rating: 5,
    area: 'Shahpura, Bhopal (462039)',
    source: 'google',
    permissionConfirmed: true,
  },
  {
    id: 'gmb-vandita-pateriya',
    status: 'confirmed',
    name: 'vandita pateriya',
    date: '3 Jul 2023',
    quote: "Initially when I joined I couldn't do 2 suryanamaskar but now I can do 6 suryanamaskar in one go. It has just been 15 days and I can feel the changes .",
    rating: 5,
    area: 'Gulmohar Colony, Bhopal',
    source: 'google',
    permissionConfirmed: true,
  },
  {
    id: 'gmb-meenakshi-tripathi',
    status: 'confirmed',
    name: 'meenakshi tripathi',
    date: '23 Sept 2023',
    lang: 'hi',
    quote:
      'अंतरंग योग class का मेरा अनुभव बहुत ही अच्छा रहा मेघा गुरुजी ने सही मायने में मुझे योग ध्यान सिखाया मेरी बीमारी 15 दिन में ठीक hogayi थी सबसे बड़ी बात वजन कम हुआ, वातावरण बहुत ही अच्छा, हम लोगों का mast ग्रुप बन गया, अभी बाहर हूं पर बहुत याद करती हूं जो भी सीखा वही से सीखा 🙏👍',
    rating: 5,
    area: 'Bawadia Kalan, Bhopal',
    source: 'google',
    permissionConfirmed: true,
  },
  {
    id: 'gmb-seema-keshwani',
    status: 'confirmed',
    name: 'Seema Keshwani',
    date: '29 Jun 2022',
    quote: 'Wonderful yoga experience at Antarang.. 👌🎉most effective and refreshing yoga sessions 🌻.. favourable and peaceful aura..Thanks to Megha Ma’am🙏💐',
    rating: 5,
    area: 'Kohefiza/VIP Road, Bhopal',
    source: 'google',
    permissionConfirmed: true,
  },
  {
    id: 'gmb-suresh-m',
    status: 'confirmed',
    name: 'Suresh M',
    date: '4 May 2022',
    quote:
      'Megha Fadnavis is a vast experienced and very talented, she teach yoga according to individual personality. I am heart patient and improved a lot from her yoga practice.',
    rating: 5,
    area: 'Kolar Road, Bhopal',
    source: 'google',
    permissionConfirmed: true,
  },
];

/** Gallery filter groups, in display order. */
export const GALLERY_GROUPS = [
  { id: 'studio', label: 'Studio classes' },
  { id: 'home', label: 'Personal trainer at home' },
  { id: 'outdoor', label: 'Terrace, park & rooftop' },
  { id: 'online', label: 'Online classes' },
  { id: 'kids', label: 'Kids' },
  { id: 'community', label: 'Community events' },
  { id: 'space', label: 'Our studio space' },
] as const;

/** Every gallery photo is the owner's own, imported by tools/import-real-photos.mjs (slots gallery-01, gallery-02, ...). */
const GROUP_ORDER: string[] = GALLERY_GROUPS.map((g) => g.id);
export const gallery: GalleryItem[] = [...slotsWithPrefix("maps-"), ...slotsWithPrefix("gallery-")].map((slot) => {
  const img = getImage(slot);
  return {
    id: slot,
    image: { slot },
    group: img.category,
    layout: img.ratio > 1.2 ? 'wide' : img.ratio < 0.85 ? 'tall' : 'square',
  } satisfies GalleryItem;
}).sort((a, b) => GROUP_ORDER.indexOf(a.group ?? '') - GROUP_ORDER.indexOf(b.group ?? ''));

/**
 * FAQ answers here are general guidance that holds for any well-run yoga class.
 * Where an answer depends on a business fact, `dependsOn` makes the UI point people to us until it is confirmed.
 */
export const faq: FaqItem[] = [
  {
    id: 'bhopal-fees',
    group: 'Classes in Bhopal',
    home: true,
    question: 'What are the fees for yoga classes in Bhopal?',
    answer:
      'It depends on the type of class you choose. Our group classes are ₹2,000 per month. One-to-one sessions with a personal trainer at your home are priced separately, depending on how often you train and what you need. Call or WhatsApp us and we will suggest the best option for you.',
  },
  {
    id: 'bhopal-personal-trainer',
    group: 'Classes in Bhopal',
    home: true,
    question: 'What is the fee for a personal yoga trainer in Bhopal?',
    answer:
      'A personal yoga trainer at your home in Bhopal costs between ₹10,000 and ₹20,000 per month, depending on the number of sessions and your goals. Every plan is built around your health, schedule and progress.',
  },
  {
    id: 'bhopal-weight-loss-women',
    group: 'Classes in Bhopal',
    home: true,
    question: 'What are the fees for group weight loss yoga for women in Bhopal?',
    answer:
      'Our group weight loss yoga class for women is ₹2,000 per month. You practise in a supportive group that helps you stay regular, which is what makes the difference.',
  },
  {
    id: 'bhopal-online',
    group: 'Classes in Bhopal',
    home: true,
    question: 'Do you offer online yoga classes in Bhopal?',
    answer:
      'Yes. You can join live group classes, live one-to-one sessions, or follow recorded classes at your own pace, from anywhere in Bhopal or beyond.',
  },
  {
    id: 'bhopal-where',
    group: 'Classes in Bhopal',
    home: true,
    question: 'Where are your yoga classes in Bhopal?',
    answer:
      `Our studio is at ${NAP.address}. We also offer a personal yoga trainer at home and online classes.`,
  },
  {
    id: 'bhopal-kids-seniors',
    group: 'Classes in Bhopal',
    question: 'Do you have yoga classes for kids and seniors in Bhopal?',
    answer:
      'Yes. We teach all age groups, with playful kids yoga for children and gentler, carefully adapted classes for seniors. Tell us the age and any health concerns when you enquire.',
  },
  {
    id: 'bhopal-health',
    group: 'Classes in Bhopal',
    question: 'Do you offer yoga for back pain, diabetes and stress in Bhopal?',
    answer:
      'Yes. We run focused classes for back pain, diabetes and stress management. Yoga supports your medical care rather than replacing it, so please keep following your doctor’s advice and tell us about your condition before you start.',
  },
  {
    id: 'beginners',
    group: 'Getting started',
    question: 'Can complete beginners join?',
    answer:
      'Yes. You do not need to be flexible, fit or experienced to start. Tell us a little about yourself when you enquire and we will suggest where to begin.',
  },
  {
    id: 'experience',
    group: 'Getting started',
    question: 'Do I need previous yoga experience?',
    answer:
      'No. Each program lists the experience it is designed for, from first-timers to long-time practitioners. If you are unsure, choose “Help me choose” on the enquiry form.',
  },
  {
    id: 'wear',
    group: 'Getting started',
    question: 'What should I wear?',
    answer:
      'Comfortable clothing you can stretch and breathe in. Most people practise barefoot. Avoid anything very loose that falls over your face when you fold forward.',
  },
  {
    id: 'bring',
    group: 'Getting started',
    question: 'What should I bring?',
    answer:
      'A water bottle and a small towel. If you have your own mat, bring it. Arrive with an empty or light stomach: a gap of about two hours after a full meal is usually comfortable.',
    dependsOn: ['studioFacilities'],
  },
  {
    id: 'health',
    group: 'Getting started',
    question: 'I have an injury or a health condition. Can I practise?',
    answer:
      'Please check with your doctor first, and tell your teacher before class so the practice can be adapted. Yoga is not a substitute for medical care.',
  },
  {
    id: 'duration',
    group: 'Getting started',
    question: 'How long is each class?',
    answer: 'Each program page lists its duration.',
    dependsOn: [],
  },
  {
    id: 'timings',
    group: 'Booking & policies',
    question: 'What are the class timings?',
    answer: 'The weekly timetable for studio and online classes is on the Schedule & Pricing page.',
  },
  {
    id: 'pricing',
    group: 'Booking & policies',
    question: 'How much do classes cost?',
    answer: 'Group classes are ₹2,000 per month, and a personal yoga trainer at home costs ₹10,000 to ₹20,000 per month, depending on what you need. Ask us about any other class and we will share the fee.',
  },
  {
    id: 'register',
    group: 'Booking & policies',
    question: 'How do I register?',
    answer:
      'Send an enquiry from any program page or the Contact page, or message us on WhatsApp. We will reply to confirm your class, timing and how to pay. Your place is confirmed only when we reply.',
  },
  {
    id: 'trial',
    group: 'Booking & policies',
    question: 'Can I try a class first?',
    answer: 'Choose “Book a trial” when you enquire and we will let you know what is available.',
    dependsOn: ['trialOffer'],
  },
  {
    id: 'cancel',
    group: 'Booking & policies',
    question: 'What if I need to cancel or reschedule?',
    answer: 'Let us know as early as you can.',
    dependsOn: ['cancellationPolicy'],
  },
  {
    id: 'online-how',
    group: 'Online',
    question: 'How do online classes work?',
    answer:
      'There are three ways to practise online: live group classes, live one-to-one sessions, and recorded classes you can follow at any time. For live classes you join a video call at the scheduled time; we send the joining details after you register.',
    dependsOn: ['onlinePlatform'],
  },
  {
    id: 'online-setup',
    group: 'Online',
    question: 'What do I need for online classes?',
    answer:
      'A quiet space about the length of a mat, a stable internet connection, and a phone, tablet or laptop placed where you can see the screen from your mat. A laptop or tablet makes it easier to follow along than a phone.',
  },
  {
    id: 'online-camera',
    group: 'Online',
    question: 'Do I have to keep my camera on in live classes?',
    answer:
      'It helps your teacher guide you, especially in one-to-one sessions, but you can tell us your preference when you register.',
  },
  {
    id: 'studio-where',
    group: 'Studio',
    question: 'Where is the studio?',
    answer: `${NAP.address}. The map is on the Locations page.`,
  },
];
