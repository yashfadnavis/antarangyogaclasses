import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Lines from '../motion/Lines';
import { faq } from '../../content';
import styles from './HomeFaq.module.css';

export const homeFaq = faq.filter((f) => f.home);

/** Home: the Bhopal questions people ask most, as an accordion. */
export default function HomeFaq() {
  return (
    <section id="faq" className="section surface-ivory" aria-labelledby="home-faq-title">
      <div className={`container ${styles.inner}`}>
        <div className={styles.head}>
          <p className={styles.eyebrow} data-reveal="fade">
            FAQs · What people in Bhopal ask us
          </p>
          <Lines id="home-faq-title" className={`t-h2 ${styles.title}`} lines={['Frequently Asked Questions']} />
          <p className={`t-body ${styles.intro}`} data-reveal="fade">
            Answers about fees, classes and timings for yoga in Bhopal.
          </p>
        </div>

        <div className={styles.list}>
          {homeFaq.map((f) => (
            <details key={f.id} className={styles.item}>
              <summary className={styles.q}>
                <span>{f.question}</span>
                <span className={styles.icon} aria-hidden="true" />
              </summary>
              <p className={styles.a}>{f.answer}</p>
            </details>
          ))}
        </div>

        <p className={styles.foot}>
          For anything else about yoga classes in Bhopal, message us on WhatsApp.{' '}
          <Link to="/faq" className={styles.all}>
            View all FAQs
            <ArrowRight aria-hidden="true" size={16} strokeWidth={1.8} />
          </Link>
        </p>
      </div>
    </section>
  );
}
