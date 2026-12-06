import { useRef } from 'react';
import PageHeader from '../components/common/PageHeader';
import { PendingNotice } from '../components/common/Notices';
import Testimonials from '../components/sections/Testimonials';
import CallStrip from '../components/sections/CallStrip';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { DEMO_MODE, selectTestimonials } from '../content';
import { useSeo } from '../lib/seo';

export default function TestimonialsPage() {
  useSeo({
    title: 'Reviews from Students in Bhopal',
    path: '/testimonials',
    description: 'Read what students across Bhopal say about yoga classes at Antarang Yoga Classes, Gautam Nagar.',
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const hasReviews = selectTestimonials().length > 0 || DEMO_MODE;

  return (
    <div ref={scope}>
      <PageHeader
        title={['Student', 'experiences.']}
        crumbs={[{ to: '/testimonials', label: 'Testimonials' }]}
        intro="Real reviews from people in Bhopal who practise with us."
      />
      {hasReviews ? (
        <Testimonials />
      ) : (
        <section className="section surface-ivory" style={{ paddingTop: 0 }}>
          <div className="container">
            <PendingNotice title="Reviews are on their way.">Call or WhatsApp us to speak with us directly.</PendingNotice>
          </div>
        </section>
      )}
      <CallStrip />
      <FinalCta title={['Join them', 'on the mat.']} />
    </div>
  );
}
