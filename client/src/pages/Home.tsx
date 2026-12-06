import { useRef } from 'react';
import Hero from '../components/hero/Hero';
import Intro from '../components/sections/Intro';
import TwoWays from '../components/sections/TwoWays';
import ProgramsPreview from '../components/sections/ProgramsPreview';
import Pathways from '../components/sections/Pathways';
import Approach from '../components/sections/Approach';
import InstructorTeaser from '../components/sections/InstructorTeaser';
import Atmosphere from '../components/sections/Atmosphere';
import Testimonials from '../components/sections/Testimonials';
import SchedulePreview from '../components/sections/SchedulePreview';
import JournalPreview from '../components/sections/JournalPreview';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { useHeaderTone } from '../app/chrome';
import { useSeo } from '../lib/seo';

export default function Home() {
  useHeaderTone('dark');
  useSeo({
    title: 'Home',
    path: '/',
    description:
      'Yoga for every stage of practice, in the studio and online. Live group classes, one-to-one sessions and recorded classes, taught with care by Antarang Yoga Classes.',
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope}>
      <Hero />
      <Intro />
      <TwoWays />
      <ProgramsPreview />
      <Pathways />
      <Approach />
      <InstructorTeaser />
      <Atmosphere />
      <Testimonials />
      <SchedulePreview />
      <JournalPreview />
      <FinalCta />
    </div>
  );
}
