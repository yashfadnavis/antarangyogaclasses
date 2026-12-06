import { forwardRef, useRef } from 'react';
import { Phone } from 'lucide-react';
import { ButtonA, ButtonLink } from '../common/Button';
import { contact, telHref } from '../../lib/contact';
import { enquiryPath } from '../../lib/routes';
import Picture from '../media/Picture';
import SpiralLine from '../brand/SpiralLine';
import { gsap, motionDisabled, useGSAP } from '../motion/gsap';
import HeroForm from './HeroForm';
import styles from './Hero.module.css';

const HEADLINE = ['Top Rated Yoga', 'Classes in Bhopal'];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const spiral = useRef<SVGPathElement>(null);
  const progress = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      if (motionDisabled()) return;
      // The headline, arch and copy enter with CSS animations (they start on first paint, so LCP never waits for JS).
      // GSAP adds the parts that need it: the spiral drawing in, and scroll-linked motion.
      gsap.fromTo(spiral.current, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', delay: 0.2 });

      // Scroll cue: the small (40px) spiral fills as the hero scrolls away; it stops updating once the hero is gone.
      gsap.fromTo(
        progress.current,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className={`surface-deep ${styles.hero}`} data-surface="dark" aria-labelledby="hero-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={`t-display ${styles.title}`}>
            {HEADLINE.map((l, i) => (
              <span className="line" key={i}>
                <span>{l}</span>
                {i === 0 ? ' ' : null}
              </span>
            ))}
          </h1>

          <p className={`t-lead ${styles.lead}`} data-hero-fade>
            Group classes at our Gautam Nagar studio, a personal yoga trainer at your home, and online classes, for every age group.
            Yoga for back pain, diabetes, weight loss, stress and kids.
          </p>

          <div className={styles.actions} data-hero-fade>
            <ButtonLink to={enquiryPath({ intent: 'trial' })} variant="light" size="lg">
              Book your yoga class
            </ButtonLink>
            {contact.phone ? (
              <ButtonA href={telHref(contact.phone)} variant="ghost-light" size="lg" icon={<Phone size={18} strokeWidth={1.8} />}>
                Call {contact.phone}
              </ButtonA>
            ) : null}
          </div>
        </div>

        <div className={styles.media}>
          <div className={styles.spiral} aria-hidden="true">
            <SpiralLine ref={spiral} turns={3.4} rotate={150} strokeWidth={1.1} className={styles.spiralSvg} />
          </div>
          <div className={styles.archWrap}>
          <div className={styles.archClip}>
            <div className={styles.archInner}>
              <Picture slot="hero" priority fill sizes="(min-width: 900px) 30vw, 70vw" />
            </div>
          </div>
          </div>
          <div className={styles.formWrap} data-hero-fade data-hide-floating>
            <HeroForm />
          </div>
        </div>
      </div>

      <div className={`container ${styles.foot}`} data-hero-fade>
        <ul role="list" className={styles.formats} aria-label="Ways to practise">
          <li>Group classes in Gautam Nagar</li>
          <li>Personal yoga trainer at home</li>
          <li>Online yoga classes</li>
        </ul>
        <a href="#services" className={styles.scroll}>
          <svg viewBox="0 0 200 200" aria-hidden="true" className={styles.scrollSpiral}>
            <SpiralTrack />
            <SpiralProgress ref={progress} />
          </svg>
          <span className="visually-hidden">Skip to our services</span>
        </a>
      </div>
    </section>
  );
}

function spiralD(turns = 2.6) {
  const pts: string[] = [];
  const steps = Math.round(turns * 60);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = 8 + 86 * Math.pow(1 - t, 1.1);
    const a = -Math.PI / 2 + t * turns * Math.PI * 2;
    pts.push(`${i ? 'L' : 'M'}${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}
const SCROLL_D = spiralD();

function SpiralTrack() {
  return <path d={SCROLL_D} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="6" strokeLinecap="round" />;
}

const SpiralProgress = forwardRef<SVGPathElement>(function SpiralProgress(_p, ref) {
  return (
    <path ref={ref} d={SCROLL_D} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
  );
});

