import { useRef } from 'react';
import Lines from '../motion/Lines';
import SpiralMark from '../brand/SpiralMark';
import SpiralLine from '../brand/SpiralLine';
import { ButtonA, ButtonLink } from '../common/Button';
import { gsap, motionDisabled, useGSAP } from '../motion/gsap';
import { contact, hasWhatsApp, telHref, whatsAppHref } from '../../lib/contact';
import styles from './FinalCta.module.css';

/** Offers one contact channel (WhatsApp by default); pass channel="call" where the section above already offers WhatsApp. */
export default function FinalCta({ title = ['Your journey inward', 'begins here.'], channel = 'whatsapp' }: { title?: string[]; channel?: 'call' | 'whatsapp' }) {
  const root = useRef<HTMLElement>(null);
  const line = useRef<SVGPathElement>(null);
  const wa = whatsAppHref();

  useGSAP(
    () => {
      if (motionDisabled() || !line.current) return;
      gsap.fromTo(
        line.current,
        { strokeDashoffset: 1 },
        // Drawn once on entry, not scrubbed: a scrubbed SVG stroke repaints on every scroll frame.
        { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } },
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
          <ButtonLink to="/studio" size="lg">
            Visit the studio
          </ButtonLink>
          <ButtonLink to="/online" variant="ghost-light" size="lg">
            Join online
          </ButtonLink>
          {channel === 'call' && contact.phone ? (
            <ButtonA href={telHref(contact.phone)} variant="text-light">
              Call {contact.phone}
            </ButtonA>
          ) : hasWhatsApp && wa ? (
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
