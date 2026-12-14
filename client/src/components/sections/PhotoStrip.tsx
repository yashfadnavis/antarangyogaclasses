import { ArrowRight } from 'lucide-react';
import Picture from '../media/Picture';
import Lines from '../motion/Lines';
import { ButtonLink } from '../common/Button';
import styles from './HomeExtras.module.css';

/** A hand-picked mix across studio, home, rooftop, online and kids. */
const PICKS = ['maps-03', 'maps-56', 'gallery-21', 'maps-54', 'maps-44', 'maps-24', 'maps-48', 'maps-42'];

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
