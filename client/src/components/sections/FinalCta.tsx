import { useRef } from 'react';
import Lines from '../motion/Lines';
import SpiralMark from '../brand/SpiralMark';
import SpiralLine from '../brand/SpiralLine';
import { ButtonA, ButtonLink } from '../common/Button';
import { gsap, motionDisabled, useGSAP } from '../motion/gsap';
import { hasWhatsApp, whatsAppHref } from '../../lib/contact';
import styles from './FinalCta.module.css';

export default function FinalCta({ title = ['Your journey inward', 'begins here.'] }: { title?: string[] }) {
  const root = useRef<HTMLElement>(null);
  const line = useRef<SVGPathElement>(null);
  const wa = whatsAppHref();

  useGSAP(
    () => {
      if (motionDisabled() || !line.current) return;
      gsap.fromTo(
        line.current,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'center 45%', scrub: 0.8 } },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className={`surface-deep ${styles.wrap}`} data-surface="dark" aria-labelledby="final-title">
      <div className={styles.art} aria-hidden="true">
        <SpiralLine ref={line} turns={4.2} rotate={-60} strokeWidth={1.2} className={styles.line} />
        <SpiralMark className={styles.mark} />
      </div>
      <div className={`container ${styles.inner}`}>
        <Lines id="final-title" className={`t-display ${styles.title}`} lines={title} />
        <p className={`t-lead ${styles.lead}`} data-reveal="fade">
          Choose the way you want to practise. We will help with the rest.
        </p>
        <div className={styles.actions} data-reveal="fade">
          <ButtonLink to="/studio" variant="light" size="lg">
            Visit the studio
          </ButtonLink>
          <ButtonLink to="/online" variant="ghost-light" size="lg">
            Join online
          </ButtonLink>
          {hasWhatsApp && wa ? (
            <ButtonA href={wa} variant="text-light">
              Ask us on WhatsApp
            </ButtonA>
          ) : (
            <ButtonLink to="/contact" variant="text-light">
              Send us a question
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}
