import Lines from '../motion/Lines';
import Picture from '../media/Picture';
import { ButtonLink } from '../common/Button';
import styles from './Atmosphere.module.css';

/** Image-led mosaic with mixed frames: arch, leaf corner, ellipse, wide. */
export default function Atmosphere() {
  return (
    <section className={`section surface-ivory ${styles.wrap}`} aria-labelledby="atmos-title">
      <div className="container">
        <div className={styles.mosaic}>
          <div className={styles.titleCell}>
            <Lines id="atmos-title" className="t-h2" lines={['Quiet rooms,', 'unhurried hours.']} />
            <p className={`t-body ${styles.note}`} data-reveal="fade">
              Practice needs a little space and a little time. Here is the feeling we make room for.
            </p>
            <ButtonLink to="/gallery" variant="text">
              View the gallery
            </ButtonLink>
          </div>
          <div className={`${styles.cell} ${styles.a}`} data-reveal="image">
            <Picture slot="atmos-1" sizes="(min-width: 1024px) 26vw, 50vw" />
          </div>
          <div className={`${styles.cell} ${styles.b}`} data-reveal="image">
            <Picture slot="atmos-2" sizes="(min-width: 1024px) 22vw, 45vw" />
          </div>
          <div className={`${styles.cell} ${styles.c}`} data-reveal="image">
            <Picture slot="atmos-3" sizes="(min-width: 1024px) 16vw, 40vw" />
          </div>
          <div className={`${styles.cell} ${styles.d}`} data-reveal="image">
            <Picture slot="atmos-4" sizes="(min-width: 1024px) 40vw, 90vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
