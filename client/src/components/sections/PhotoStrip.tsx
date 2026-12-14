import { ArrowRight } from 'lucide-react';
import Picture from '../media/Picture';
import Lines from '../motion/Lines';
import { ButtonLink } from '../common/Button';
import styles from './HomeExtras.module.css';

/** A hand-picked mix across studio, home, rooftop, online and kids. */
const PICKS = ['gallery-01', 'gallery-03', 'gallery-21', 'gallery-42', 'gallery-09', 'gallery-43', 'gallery-24', 'gallery-12'];

/** Home: a mosaic of real class photos leading to the gallery. */
export default function PhotoStrip() {
  return (
    <section className={`section surface-ivory ${styles.section}`} aria-labelledby="photos-title">
      <div className="container">
        <div className={styles.headRow}>
          <div>
            <p className={styles.eyebrow} data-reveal="fade">
              From our classes
            </p>
            <Lines as="h2" id="photos-title" className="t-h2" lines={['Real people,', 'real practice']} />
          </div>
          <ButtonLink to="/gallery" variant="secondary" icon={<ArrowRight size={18} strokeWidth={1.8} />}>
            View the full gallery
          </ButtonLink>
        </div>
        <ul role="list" className={styles.mosaic}>
          {PICKS.map((slot) => (
            <li key={slot} data-reveal="image">
              <Picture slot={slot} fill sizes="(min-width: 900px) 25vw, 50vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
