import { Star } from 'lucide-react';
import Lines from '../motion/Lines';
import { ButtonLink } from '../common/Button';
import { DEMO_MODE, pendingReviewSlots, selectTestimonials, type Testimonial } from '../../content';
import { enquiryPath } from '../../lib/routes';
import styles from './Testimonials.module.css';

type Props = { headingLevel?: 'h1' | 'h2'; showCta?: boolean; /** Show only the first N reviews (home page). */ limit?: number };

/**
 * Google reviews from our Business Profile: Google mark, 5 stars, name, review, and the reviewer's area.
 * Only real, confirmed reviews render on the live site. In development, empty slots show as labelled placeholders.
 */
export default function Testimonials({ headingLevel = 'h2', showCta = true, limit }: Props) {
  const all = selectTestimonials();
  const items = limit ? all.slice(0, limit) : all;
  const placeholders = !items.length && DEMO_MODE ? pendingReviewSlots() : [];
  if (!items.length && !placeholders.length) return null;

  return (
    <section id="testimonials" className={`section surface-sand ${styles.wrap}`} aria-labelledby="voices-title">
      <div className="container">
        <div className={styles.head}>
          <p className={styles.eyebrow} data-reveal="fade">
            Testimonials · What our students say
          </p>
          <Lines as={headingLevel} id="voices-title" className={`t-h2 ${styles.title}`} lines={['Why People of Bhopal', 'Choose Us for Yoga']} />
          <p className={`t-body ${styles.intro}`} data-reveal="fade">
            Hear from students across Bhopal who practise with us, in their own words on Google.
          </p>
        </div>

        <ul role="list" className={styles.grid}>
          {items.map((t) => (
            <ReviewCard key={t.id} t={t} />
          ))}
          {placeholders.map((t) => (
            <li key={t.id} className={`${styles.card} ${styles.placeholder}`}>
              <GoogleMark />
              <Stars rating={t.rating ?? 5} />
              <p className={styles.name}>Reviewer’s name</p>
              <p className={styles.quote}>Review text from our Google Business Profile goes here (content/collections.ts).</p>
              {t.area ? <p className={styles.area}>{t.area}</p> : null}
              <span className={styles.badge}>Placeholder · not shown on the live site</span>
            </li>
          ))}
        </ul>

        {showCta ? (
          <div className={styles.foot} data-reveal="fade">
            <ButtonLink to={enquiryPath({ intent: 'trial' })} size="lg">
              Book your first class
            </ButtonLink>
            {limit && all.length > limit ? (
              <ButtonLink to="/testimonials" variant="secondary" size="lg">
                Read all reviews
              </ButtonLink>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ReviewCard({ t }: { t: Testimonial }) {
  return (
    <li className={styles.card} data-reveal="fade">
      <figure className={styles.figure}>
        {t.source === 'google' ? <GoogleMark /> : null}
        {t.rating ? <Stars rating={t.rating} /> : null}
        <figcaption className={styles.name}>
          {t.name}
          {t.date ? <span className={styles.date}>{t.date}</span> : null}
        </figcaption>
        <blockquote className={styles.quote} lang={t.lang}>
          {t.quote}
        </blockquote>
        {t.area || t.context ? <p className={styles.area}>{t.area ?? t.context}</p> : null}
      </figure>
    </li>
  );
}

function Stars({ rating }: { rating: number }) {
  const n = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <p className={styles.stars}>
      <span className="visually-hidden">Rated {n} out of 5 stars</span>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden="true" size={18} strokeWidth={1.5} className={i < n ? styles.starOn : styles.starOff} />
      ))}
    </p>
  );
}

/** Google "G" mark, built from the theme's Google colour tokens. */
function GoogleMark() {
  return (
    <svg className={styles.google} viewBox="0 0 48 48" role="img" aria-label="Google review">
      <path fill="var(--google-red)" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="var(--google-blue)" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="var(--google-yellow)" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="var(--google-green)" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
