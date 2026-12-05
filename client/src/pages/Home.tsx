import Hero from '../components/hero/Hero';
import { useHeaderTone } from '../app/chrome';

export default function Home() {
  useHeaderTone('dark');
  return (
    <>
      <Hero />
      <div id="introduction" style={{ height: '150vh' }} />
    </>
  );
}
