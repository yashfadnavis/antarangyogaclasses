import { useMemo, useRef } from 'react';
import Hero from '../components/hero/Hero';
import Services from '../components/sections/Services';
import CallStrip from '../components/sections/CallStrip';
import TwoWays from '../components/sections/TwoWays';
import Testimonials from '../components/sections/Testimonials';
import HomeFaq, { homeFaq } from '../components/sections/HomeFaq';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { useHeaderTone } from '../app/chrome';
import { useSeo } from '../lib/seo';

/**
 * Home, in the order the owner asked for (2026-12-06): headline + enquiry, services, reviews, FAQs,
 * with a call to action between sections.
 */
export default function Home() {
  useHeaderTone('dark');
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: homeFaq.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    }),
    [],
  );
  useSeo({
    title: 'Top Rated Yoga Classes in Bhopal',
    path: '/',
    description:
      'Top rated yoga classes in Bhopal for all age groups: group classes in Gautam Nagar, personal yoga trainer at home, online classes, and yoga for back pain, diabetes, weight loss, stress and kids.',
    jsonLd,
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope}>
      <Hero />
      <Services />
      <CallStrip />
      <TwoWays />
      <Testimonials limit={3} />
      <HomeFaq />
      <CallStrip title="Ready to start yoga in Bhopal?" text="Call or WhatsApp us today and book your first class." />
      <FinalCta title={['Your practice', 'begins here.']} />
    </div>
  );
}
