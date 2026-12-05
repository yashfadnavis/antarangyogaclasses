import Lines from '../motion/Lines';
import { selectTestimonials } from '../../content';
import styles from './Testimonials.module.css';

/** Renders only when real, permission-confirmed testimonials exist. No ratings, ever. */
export default function Testimonials() {
  const items = selectTestimonials();
  if (!items.length) return null;
  const [first, ...rest] = items;

  return (
    <section className={`section surface-deep ${styles.wrap}`} data-surface="dark" aria-labelledby="voices-title">
      <div className="container">
        <Lines id="voices-title" className={`t-h2 ${styles.title}`} lines={['In their words.']} />
        <figure className={styles.feature} data-reveal="fade">
          <blockquote className={styles.bigQuote}>{first.quote}</blockquote>
          <figcaption className={styles.cap}>
            {first.name}
            {first.context ? <span>, {first.context}</span> : null}
          </figcaption>
        </figure>
        {rest.length ? (
          <ul role="list" className={styles.more}>
            {rest.map((t) => (
              <li key={t.id} data-reveal="fade">
                <figure>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption className={styles.cap}>
                    {t.name}
                    {t.context ? <span>, {t.context}</span> : null}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
