import { CalendarCheck, MessageCircle, Sprout } from 'lucide-react';
import { ButtonLink } from '../common/Button';
import Lines from '../motion/Lines';
import { enquiryPath } from '../../lib/routes';
import styles from './HomeExtras.module.css';

const STEPS = [
  {
    icon: MessageCircle,
    title: 'Tell us what you need',
    text: 'Call, WhatsApp or send the form. Share your age, any health concerns and what you want from yoga.',
  },
  {
    icon: CalendarCheck,
    title: 'Pick the right format',
    text: 'We suggest a group class at the studio, a personal trainer at your home, or live online classes, and a timing that suits you.',
  },
  {
    icon: Sprout,
    title: 'Start practising',
    text: 'Your teacher guides every pose and adjusts it to your body, and the practice grows with you week by week.',
  },
];

/** Home: three plain steps from first message to first class. */
export default function HowItWorks() {
  return (
    <section className={`section surface-ivory ${styles.section}`} aria-labelledby="steps-title">
      <div className="container">
        <div className={styles.head}>
          <p className={styles.eyebrow} data-reveal="fade">
            Getting started
          </p>
          <Lines as="h2" id="steps-title" className="t-h2" lines={['Starting is', 'simple']} />
        </div>
        <ol className={styles.steps}>
          {STEPS.map((s, i) => (
            <li key={s.title} className={styles.step} data-reveal="fade">
              <span className={styles.stepNum} aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <s.icon className={styles.stepIcon} size={28} strokeWidth={1.5} aria-hidden="true" />
              <h3 className={styles.stepTitle}>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <div className={styles.center} data-reveal="fade">
          <ButtonLink to={enquiryPath({ intent: 'trial' })} size="lg">
            Book your yoga class
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
