import type { FaqItem, GalleryItem, Instructor, PricePlan, Program, ScheduleSlot, Testimonial } from './types';

/*
 * CONFIRMED CONTENT ONLY.
 * Add real programs, timetable, prices, instructors and testimonials here with status 'confirmed'.
 * Until the owner supplies them these lists stay empty and the site shows honest "being finalised" states.
 */

export const programs: Program[] = [];
export const schedule: ScheduleSlot[] = [];
export const pricing: PricePlan[] = [];
export const instructors: Instructor[] = [];
/** Only add testimonials with the student's written permission (permissionConfirmed: true). */
export const testimonials: Testimonial[] = [];

/** Gallery uses the image registry; interim licensed images are mood imagery, not the Antarang studio. */
export const gallery: GalleryItem[] = [
  { id: 'g1', image: { slot: 'gallery-1' }, layout: 'tall' },
  { id: 'g2', image: { slot: 'gallery-2' }, layout: 'wide' },
  { id: 'g3', image: { slot: 'gallery-3' }, layout: 'square' },
  { id: 'g4', image: { slot: 'gallery-4' }, layout: 'tall' },
  { id: 'g5', image: { slot: 'gallery-5' }, layout: 'square' },
  { id: 'g6', image: { slot: 'gallery-6' }, layout: 'wide' },
  { id: 'g7', image: { slot: 'gallery-7' }, layout: 'tall' },
  { id: 'g8', image: { slot: 'gallery-8' }, layout: 'square' },
];

/**
 * FAQ answers here are general guidance that holds for any well-run yoga class.
 * Where an answer depends on a business fact, `dependsOn` makes the UI point people to us until it is confirmed.
 */
export const faq: FaqItem[] = [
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
    answer: 'Current prices and packages are listed on the Schedule & Pricing page.',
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
    answer: 'The address, map and directions are on the Contact page.',
    dependsOn: ['address'],
  },
];
