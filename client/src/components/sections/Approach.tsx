import Lines from '../motion/Lines';
import Picture from '../media/Picture';
import styles from './Approach.module.css';

export const PRINCIPLES = [
  { title: 'Breath first', text: 'Every class starts with the breath. It sets the pace, and it tells you when to ease off.' },
  { title: 'Movement with attention', text: 'Fewer postures, done with care. Understanding a pose matters more than how deep it goes.' },
  { title: 'Strength and ease', text: 'Effort balanced by softness: steady where you need to be, relaxed where you can be.' },
  { title: 'Stillness', text: 'Time to sit, rest and notice what changed. Meditation is part of the practice, not an extra.' },
  { title: 'A practice you can keep', text: 'Small, regular practice over occasional intensity. Progress comes from coming back.' },
];

export default function Approach() {
  return (
    <section className={`section surface-ivory ${styles.wrap}`} aria-labelledby="approach-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.lead}>
          <Lines id="approach-title" className={`t-h1 ${styles.title}`} lines={['Less effort,', 'more attention.']} />
          <div className={styles.media} data-reveal="image">
            <div data-parallax="10" className={styles.parallax}>
              <Picture slot="approach" sizes="(min-width: 1024px) 30vw, 80vw" />
            </div>
          </div>
        </div>

        <div className={styles.side}>
          <p className="t-lead" data-reveal="fade">
            Our teaching draws on traditional yoga: posture, breath and meditation practised together. It is presented simply, so you
            can bring it into everyday life.
          </p>
          <ul role="list" className={styles.list}>
            {PRINCIPLES.map((p) => (
              <li key={p.title} data-reveal="fade">
                <h3 className={styles.pTitle}>{p.title}</h3>
                <p className={styles.pText}>{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
