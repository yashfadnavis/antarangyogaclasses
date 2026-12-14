import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Picture from '../media/Picture';
import Lines from '../motion/Lines';
import { enquiryPath } from '../../lib/routes';
import styles from './HomeExtras.module.css';

const GROUPS = [
  {
    slot: 'age-kids',
    title: 'Kids',
    text: 'Playful, safe classes that build flexibility, focus and good posture, so children enjoy moving and sit better at their desks.',
    program: 'Yoga for kids',
  },
  {
    slot: 'age-adults',
    title: 'Adults',
    text: 'Strength, flexibility and a calmer mind around a busy life. Join a group class, train one-to-one at home, or practise online.',
    program: 'Group yoga class',
  },
  {
    slot: 'age-seniors',
    title: 'Seniors',
    text: 'Gentle, chair-supported and standing practice at a comfortable pace, often at home, for joints, balance, breathing and blood sugar.',
    program: 'Personal yoga trainer at home',
  },
];

/** Home: who we teach, each with a real photo from our classes. */
export default function AgeGroups() {
  return (
    <section className={`section surface-sand ${styles.section}`} aria-labelledby="ages-title">
      <div className="container">
        <div className={styles.head}>
          <p className={styles.eyebrow} data-reveal="fade">
            Kids · Adults · Seniors
          </p>
          <Lines as="h2" id="ages-title" className="t-h2" lines={['Yoga for every', 'age group']} />
          <p className={`t-body ${styles.intro}`} data-reveal="fade">
            Every photo on this site is from our own classes in Bhopal: real students, in the studio, in their homes and online.
          </p>
        </div>
        <ul role="list" className={styles.ages}>
          {GROUPS.map((g) => (
            <li key={g.slot} className={styles.age} data-reveal="fade">
              <Picture slot={g.slot} sizes="(min-width: 900px) 30vw, 92vw" />
              <div className={styles.ageBody}>
                <h3 className={styles.ageTitle}>{g.title}</h3>
                <p>{g.text}</p>
                <Link to={enquiryPath({ program: g.program, intent: 'trial' })} className={styles.arrowLink}>
                  Enquire for {g.title.toLowerCase()}
                  <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
