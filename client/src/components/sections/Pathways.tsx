import { Link } from 'react-router-dom';
import Lines from '../motion/Lines';
import type { Level } from '../../content';
import styles from './Pathways.module.css';

/** A real sequence (new → experienced), so it is numbered. */
const STAGES: { level: Level; title: string; text: string }[] = [
  {
    level: 'beginner',
    title: 'Starting out',
    text: 'You have never practised, or only a little. Begin with the basics, at a slow pace, with plenty of explanation.',
  },
  {
    level: 'returning',
    title: 'Coming back',
    text: 'You practised before and stopped. Rebuild gently, without pushing to where you used to be.',
  },
  {
    level: 'intermediate',
    title: 'Building a practice',
    text: 'You know the common postures. Deepen your understanding, add strength and hold poses with steadier breath.',
  },
  {
    level: 'experienced',
    title: 'Going further',
    text: 'You practise regularly. Refine the details, explore longer sequences and quieter, more subtle work.',
  },
];

export default function Pathways() {
  return (
    <section className={`section surface-sand grain ${styles.wrap}`} aria-labelledby="pathways-title">
      <div className="container">
        <div className={styles.head}>
          <Lines id="pathways-title" className="t-h2" lines={['Yoga for every', 'stage of practice.']} />
          <p className={`t-body ${styles.note}`} data-reveal="fade">
            You do not need to be flexible or fit to begin. Find where you are now; each path leads to programs designed for that stage.
          </p>
        </div>

        <ol className={styles.stages} role="list">
          {STAGES.map((s, i) => (
            <li key={s.level} className={styles.stage} data-reveal="fade">
              <span className={styles.num} aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className={styles.title}>{s.title}</h3>
              <p className={styles.text}>{s.text}</p>
              <Link to={`/programs?level=${s.level}`} className={styles.link}>
                Classes for this stage<span className="visually-hidden">: {s.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
