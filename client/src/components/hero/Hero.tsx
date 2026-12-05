import { forwardRef, useRef } from 'react';
import { Link } from 'react-router-dom';
import Picture from '../media/Picture';
import SpiralLine from '../brand/SpiralLine';
import { ButtonLink } from '../common/Button';
import { gsap, motionDisabled, useGSAP } from '../motion/gsap';
import { enquiryPath } from '../../lib/routes';
import styles from './Hero.module.css';

const HEADLINE = ['Find your', 'way inward.'];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const spiral = useRef<SVGPathElement>(null);
  const progress = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      if (motionDisabled()) return;
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.set(q('[data-hero-reveal]'), { autoAlpha: 1 })
        .fromTo(q(`.${styles.archClip}`), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0)
        .from(q(`.${styles.archClip} img, .${styles.archClip} [data-placeholder]`), { scale: 1.18, duration: 2, ease: 'power3.out' }, 0)
        .from(q(`.${styles.title} .line > span`), { yPercent: 110, duration: 1.2, stagger: 0.1 }, 0.35)
        .fromTo(spiral.current, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut' }, 0.2)
        .from(q('[data-hero-fade]'), { autoAlpha: 0, y: 16, duration: 1, stagger: 0.08, ease: 'power3.out' }, 0.9)
        .set(q(`.${styles.archClip}`), { clearProps: 'clipPath' });

      // Gentle drift of the image as the hero scrolls away.
      gsap.to(q(`.${styles.archInner}`), {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
      });

      // Scroll indicator: the small spiral fills in as the page is read.
      gsap.fromTo(
        progress.current,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.4 } },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className={`surface-deep ${styles.hero}`} data-surface="dark" aria-labelledby="hero-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={`t-display ${styles.title}`} data-hero-reveal>
            {HEADLINE.map((l, i) => (
              <span className="line" key={i}>
                <span>{l}</span>
                {i === 0 ? ' ' : null}
              </span>
            ))}
          </h1>

          <p className={`t-lead ${styles.lead}`} data-hero-fade>
            Yoga for every stage of practice, taught with care. Join a class in the studio, or practise online, live or at your own
            pace.
          </p>

          <div className={styles.ctas} data-hero-fade>
            <ButtonLink to="/studio" variant="light" size="lg">
              Explore studio classes
            </ButtonLink>
            <ButtonLink to="/online" variant="ghost-light" size="lg">
              Explore online classes
            </ButtonLink>
          </div>
          <p className={styles.trial} data-hero-fade>
            New to yoga? <ButtonLinkInline to={enquiryPath({ intent: 'trial' })}>Request a trial class</ButtonLinkInline>
          </p>
        </div>

        <div className={styles.media}>
          <div className={styles.spiral} aria-hidden="true">
            <SpiralLine ref={spiral} turns={3.4} rotate={150} strokeWidth={1.1} className={styles.spiralSvg} />
          </div>
          <div className={styles.archWrap} data-hero-reveal>
          <div className={styles.archClip}>
            <div className={styles.archInner}>
              <Picture slot="hero" priority fill sizes="(min-width: 900px) 42vw, 92vw" />
            </div>
          </div>
          </div>
        </div>
      </div>

      <div className={`container ${styles.foot}`} data-hero-fade>
        <ul role="list" className={styles.formats} aria-label="Ways to practise">
          <li>Studio classes</li>
          <li>Live online, in a group or one-to-one</li>
          <li>Recorded classes, any time</li>
        </ul>
        <a href="#introduction" className={styles.scroll}>
          <svg viewBox="0 0 200 200" aria-hidden="true" className={styles.scrollSpiral}>
            <SpiralTrack />
            <SpiralProgress ref={progress} />
          </svg>
          <span className="visually-hidden">Skip to introduction</span>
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

function ButtonLinkInline({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className={styles.inlineLink}>
      {children}
    </Link>
  );
}
