import { ButtonLink } from '../common/Button';
import { SampleTag } from '../common/Notices';
import type { PricePlan } from '../../content';
import { enquiryPath } from '../../lib/routes';
import styles from './PriceList.module.css';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

const FORMAT_TEXT = { studio: 'Studio', online: 'Online', both: 'Studio or online' } as const;

export default function PriceList({ plans }: { plans: PricePlan[] }) {
  return (
    <ul role="list" className={styles.list}>
      {plans.map((p) => (
        <li key={p.id} className={[styles.plan, p.highlight && styles.highlight].filter(Boolean).join(' ')}>
          <div className={styles.top}>
            <h3 className={styles.name}>
              {p.name} <SampleTag show={p.sample} />
            </h3>
            <p className={styles.fmt}>{FORMAT_TEXT[p.format]}</p>
          </div>
          <p className={styles.price}>
            <span className="t-num">{p.price === 0 ? 'Free' : inr.format(p.price)}</span>
            <span className={styles.per}> {p.per}</span>
          </p>
          <ul role="list" className={styles.includes}>
            {p.includes.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
          {p.terms ? <p className={styles.terms}>{p.terms}</p> : null}
          <ButtonLink
            to={enquiryPath({ intent: p.highlight ? 'trial' : 'registration', format: p.format === 'both' ? undefined : p.format })}
            variant={p.highlight ? 'primary' : 'secondary'}
            className={styles.cta}
          >
            {p.highlight ? 'Request a trial' : 'Enquire'}
            <span className="visually-hidden"> about {p.name}</span>
          </ButtonLink>
        </li>
      ))}
    </ul>
  );
}
