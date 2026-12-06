import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Picture from '../media/Picture';
import Lines from '../motion/Lines';
import { ButtonLink } from '../common/Button';
import { services } from '../../content/services';
import { enquiryPath } from '../../lib/routes';
import styles from './Services.module.css';

/** Home: the six services as image cards, each with its own enquiry link. */
export default function Services({ headingLevel = 'h2' }: { headingLevel?: 'h2' | 'h1' }) {
  return (
    <section id="services" className={`section surface-ivory ${styles.wrap}`} aria-labelledby="services-title">
      <div className="container">
        <div className={styles.head}>
          <p className={styles.eyebrow} data-reveal="fade">
            Our services · For every age group
          </p>
          <Lines
            as={headingLevel}
            id="services-title"
            className={`t-h2 ${styles.title}`}
            lines={['Premier Yoga Classes for', 'All Age Groups in Bhopal']}
          />
          <p className={`t-body ${styles.intro}`} data-reveal="fade">
            Whether you want relief from back pain, support with diabetes, a personal trainer at home, steady weight loss, a calmer mind or
            a fun class for your child, we build the practice around you. Join us at our Gautam Nagar studio, at your home, or online.
          </p>
        </div>

        <ul role="list" className={styles.grid}>
          {services.map((s) => (
            <li key={s.slug} className={styles.card} data-reveal="fade">
              <div className={styles.media}>
                <Picture slot={s.image} sizes="(min-width: 1100px) 28vw, (min-width: 700px) 45vw, 92vw" />
              </div>
              <div className={styles.body}>
                <h3 className={styles.cardTitle}>{s.title}</h3>
                <p className={styles.summary}>{s.summary}</p>
                {s.fee ? <p className={styles.fee}>{s.fee}</p> : null}
                <div className={styles.links}>
                  <Link to={`/services#${s.slug}`} className={styles.more}>
                    Explore service
                    <ArrowRight aria-hidden="true" size={16} strokeWidth={1.8} />
                  </Link>
                  <Link to={enquiryPath({ program: s.enquiryLabel, intent: 'trial', format: s.format })} className={styles.enquire}>
                    Enquire<span className="visually-hidden"> about {s.title}</span>
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.foot} data-reveal="fade">
          <ButtonLink to={enquiryPath({ intent: 'trial' })} size="lg">
            Book your yoga class
          </ButtonLink>
          <ButtonLink to="/services" variant="secondary" size="lg">
            View all services
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
