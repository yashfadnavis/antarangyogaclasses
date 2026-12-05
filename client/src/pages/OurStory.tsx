import { useRef } from 'react';
import PageHeader from '../components/common/PageHeader';
import Lines from '../components/motion/Lines';
import Picture from '../components/media/Picture';
import SpiralMark from '../components/brand/SpiralMark';
import InstructorTeaser from '../components/sections/InstructorTeaser';
import FinalCta from '../components/sections/FinalCta';
import { PRINCIPLES } from '../components/sections/Approach';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { business, factValue } from '../content';
import { useSeo } from '../lib/seo';
import styles from './OurStory.module.css';

const EXPECT = [
  { title: 'A welcome, not a test', text: 'No one is expected to touch their toes. Every pose has a simpler version, and resting is always allowed.' },
  { title: 'Clear guidance', text: 'Postures are explained, not just demonstrated, so you understand what you are doing and why.' },
  { title: 'Room to grow', text: 'Programs build on each other, so you can see your practice change over weeks and months.' },
  { title: 'The same care online', text: 'Online students get the same attention and teaching as those in the room.' },
];

export default function OurStory() {
  useSeo({
    title: 'Our story',
    path: '/our-story',
    description: 'The philosophy and teaching approach behind Antarang Yoga Classes: breath, attention and a practice you can keep.',
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const meaning = factValue(business.nameMeaning);

  return (
    <div ref={scope}>
      <PageHeader
        title={['Turning', 'inward.']}
        crumbs={[{ to: '/our-story', label: 'Our Story' }]}
        intro="Antarang began with a simple idea: yoga is most useful when it helps you notice yourself more clearly. Everything we teach comes back to that."
      />

      <section className="section surface-ivory" aria-labelledby="symbol-title" style={{ paddingTop: 0 }}>
        <div className={`container ${styles.symbol}`}>
          <div className={styles.mark} data-reveal="fade">
            <SpiralMark />
          </div>
          <div className={styles.symbolCopy}>
            <Lines id="symbol-title" className={`t-h2 ${styles.h2}`} lines={['The spiral in our name.']} />
            <p className="t-lead" data-reveal="fade">
              Look closely at the first letter of our logo. It is a spiral that winds towards its centre, with a figure sitting quietly at the
              top.
            </p>
            <p className={styles.muted} data-reveal="fade">
              That is what a practice does. It starts wide, with the body and the breath, and gradually draws your attention inward, towards
              stillness.
            </p>
            {meaning ? (
              <p className={styles.meaning} data-reveal="fade">
                {meaning}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section surface-sand grain" aria-labelledby="why-title">
        <div className={`container ${styles.why}`}>
          <div className={styles.whyMedia} data-reveal="image">
            <Picture slot="approach" sizes="(min-width: 1024px) 30vw, 80vw" />
          </div>
          <div className={styles.whyCopy}>
            <Lines id="why-title" className={`t-h2 ${styles.h2}`} lines={['Why we teach', 'the way we do.']} />
            <p className="t-lead" data-reveal="fade">
              Many people try yoga once and decide it is not for them: too fast, too flexible, too hard to follow. We want the opposite
              experience.
            </p>
            <p className={styles.muted} data-reveal="fade">
              So classes move at a pace you can follow, the breath leads the movement, and the aim is understanding rather than
              performance. Whether you practise with us in the studio or at home, you should leave feeling a little more like yourself.
            </p>
          </div>
        </div>
      </section>

      <section className="section surface-ivory" aria-labelledby="principles-title">
        <div className="container">
          <Lines id="principles-title" className={`t-h2 ${styles.h2}`} lines={['What guides', 'our teaching.']} />
          <ol role="list" className={styles.principles}>
            {PRINCIPLES.map((p) => (
              <li key={p.title} data-reveal="fade">
                <h3 className={styles.pTitle}>{p.title}</h3>
                <p className={styles.muted}>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section surface-deep" data-surface="dark" aria-labelledby="expect-title">
        <div className="container">
          <Lines id="expect-title" className={`t-h2 ${styles.h2Light}`} lines={['What you can expect.']} />
          <ul role="list" className={styles.expect}>
            {EXPECT.map((e) => (
              <li key={e.title} data-reveal="fade">
                <h3 className={styles.eTitle}>{e.title}</h3>
                <p className={styles.eText}>{e.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <InstructorTeaser />
      <FinalCta />
    </div>
  );
}
