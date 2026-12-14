import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Pause, Phone, Play } from 'lucide-react';
import { ButtonA, ButtonLink } from '../common/Button';
import { contact, telHref } from '../../lib/contact';
import { enquiryPath } from '../../lib/routes';
import Picture from '../media/Picture';
import { motionDisabled } from '../motion/gsap';
import HeroForm from './HeroForm';
import styles from './Hero.module.css';

/** Banner slides: the owner's own photos, each with a short tag naming what it shows. */
const SLIDES = [
  { slot: 'banner-1', tag: 'Group yoga classes in Bhopal', focal: '50% 45%' },
  { slot: 'banner-2', tag: 'Yoga on the terrace, in the open air', focal: '50% 40%' },
  { slot: 'banner-3', tag: 'Strength and balance for every body', focal: '50% 50%' },
  { slot: 'banner-4', tag: 'Studio classes in Gautam Nagar', focal: '50% 55%' },
  { slot: 'banner-5', tag: 'Yoga for back pain and stiffness', focal: '50% 55%' },
] as const;

/** Areas our students come from (from their Google reviews), plus the studio's own neighbourhood. */
const AREAS = ['Gautam Nagar', 'Govindpura', 'Arera Colony', 'Shahpura', 'Gulmohar Colony', 'Bawadia Kalan', 'Kolar Road', 'VIP Road'];

const INTERVAL = 6500;

export default function Hero() {
  const [active, setActive] = useState(0);
  const [loadRest, setLoadRest] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);

  // Only the first slide loads with the page; the rest wait until the page has finished loading.
  useEffect(() => {
    if (motionDisabled()) setPlaying(false);
    const go = () => setLoadRest(true);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => window.removeEventListener('load', go);
  }, []);

  useEffect(() => {
    if (!loadRest || !playing || held) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % SLIDES.length), INTERVAL);
    return () => window.clearTimeout(t);
  }, [active, loadRest, playing, held]);

  return (
    <section
      className={`surface-deep ${styles.hero}`}
      data-surface="dark"
      aria-labelledby="hero-title"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={() => setHeld(false)}
    >
      <div className={styles.slides} aria-hidden="true">
        {SLIDES.map((s, i) =>
          i === 0 || loadRest ? (
            <div key={s.slot} className={styles.slide} data-active={i === active || undefined} style={{ ['--focal' as string]: s.focal }}>
              <Picture slot={s.slot} fill priority={i === 0} sizes="100vw" alt="" />
            </div>
          ) : null,
        )}
        <div className={styles.scrim} />
      </div>

      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <p className={styles.tag} data-hero-fade aria-live="polite">
            <span className={styles.tagDot} aria-hidden="true" />
            <span key={active} className={styles.tagText}>
              {SLIDES[active].tag}
            </span>
          </p>

          <h1 id="hero-title" className={`t-display ${styles.title}`}>
            <span className={styles.line}>Top Rated Yoga Classes</span> <span className={`${styles.line} ${styles.accent}`}>in Bhopal</span>
          </h1>

          <p className={`t-lead ${styles.lead}`} data-hero-fade>
            Group classes at our Gautam Nagar studio, a personal yoga trainer at your home, and live online classes, for kids, adults and
            seniors.
          </p>

          <div className={styles.actions} data-hero-fade>
            <ButtonLink to={enquiryPath({ intent: 'trial' })} size="lg">
              Book your yoga class
            </ButtonLink>
            {contact.phone ? (
              <ButtonA href={telHref(contact.phone)} variant="ghost-light" size="lg" icon={<Phone size={18} strokeWidth={1.8} />}>
                Call {contact.phone}
              </ButtonA>
            ) : null}
          </div>
        </div>

        <div className={styles.formWrap} data-hero-fade data-hide-floating>
          <HeroForm />
        </div>
      </div>

      <div className={styles.foot}>
        <div className={`container ${styles.footInner}`}>
          <ul role="list" className={styles.areas} aria-label="Areas we serve in Bhopal">
            <li className={styles.areasLabel}>
              <MapPin size={14} strokeWidth={2} aria-hidden="true" /> Serving
            </li>
            {AREAS.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <div className={styles.controls}>
            <div className={styles.dots} role="group" aria-label="Banner photos">
              {SLIDES.map((s, i) => (
                <button
                  key={s.slot}
                  type="button"
                  className={styles.dot}
                  aria-current={i === active || undefined}
                  onClick={() => {
                    setLoadRest(true);
                    setActive(i);
                  }}
                >
                  <span className="visually-hidden">
                    Photo {i + 1}: {s.tag}
                  </span>
                </button>
              ))}
            </div>
            <button type="button" className={styles.pause} onClick={() => setPlaying((p) => !p)} aria-pressed={!playing}>
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span className="visually-hidden">{playing ? 'Pause' : 'Play'} the banner slideshow</span>
            </button>
          </div>
        </div>
      </div>

      <Link to={enquiryPath({ intent: 'trial' })} className={styles.sideTab}>
        Enquire now
      </Link>
    </section>
  );
}
