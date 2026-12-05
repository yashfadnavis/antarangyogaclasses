import Lines from '../motion/Lines';
import Picture from '../media/Picture';
import { ButtonLink } from '../common/Button';
import styles from './Intro.module.css';

export default function Intro() {
  return (
    <section id="introduction" className={`section surface-ivory ${styles.intro}`} aria-labelledby="intro-title">
      <div className={`container ${styles.grid}`}>
        <Lines
          id="intro-title"
          className={`t-h1 ${styles.title}`}
          lines={['A practice that', 'begins with', 'paying attention.']}
        />

        <div className={styles.body}>
          <p className="t-lead" data-reveal="fade">
            Antarang is a place to slow down and notice: your breath, your body, how you feel today. Postures are taught clearly, breath
            comes first, and there is always time to rest.
          </p>
          <p className={`t-body ${styles.muted}`} data-reveal="fade">
            Whether you join a class in the studio or practise from home, the teaching is the same. Start where you are, and build a
            practice you can keep.
          </p>
          <ButtonLink to="/our-story" variant="text" data-reveal="fade">
            Read our story
          </ButtonLink>
        </div>

        <figure className={styles.figure}>
          <div className={styles.ellipse} data-reveal="image">
            <Picture slot="intro" sizes="(min-width: 1024px) 22vw, 60vw" />
          </div>
        </figure>
      </div>
    </section>
  );
}
