import { useMemo, useRef } from 'react';
import { Check } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Picture from '../components/media/Picture';
import { ButtonA, ButtonLink } from '../components/common/Button';
import CallStrip from '../components/sections/CallStrip';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { services } from '../content/services';
import { contact, telHref } from '../lib/contact';
import { enquiryPath } from '../lib/routes';
import { SITE_NAME, useSeo } from '../lib/seo';
import styles from './Services.module.css';

export default function Services() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: services.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'Service', name: s.title, description: s.summary, areaServed: 'Bhopal', provider: { '@type': 'LocalBusiness', name: SITE_NAME } },
      })),
    }),
    [],
  );
  useSeo({
    title: 'Yoga Services in Bhopal',
    path: '/services',
    description:
      'Yoga for back pain, diabetes yoga, personal yoga trainer at home, weight loss yoga, kids yoga and yoga for stress management in Bhopal, at Antarang Yoga Classes, Gautam Nagar.',
    jsonLd,
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope}>
      <PageHeader
        title={['Yoga Services', 'in Bhopal']}
        crumbs={[{ to: '/services', label: 'Services' }]}
        intro="Classes for every age group and every goal: at our Gautam Nagar studio, at your home with a personal trainer, or online."
      >
        <div className={styles.headActions}>
          <ButtonLink to={enquiryPath({ intent: 'trial' })}>Book your yoga class</ButtonLink>
          {contact.phone ? (
            <ButtonA href={telHref(contact.phone)} variant="secondary">
              Call {contact.phone}
            </ButtonA>
          ) : null}
        </div>
      </PageHeader>

      <section className="section surface-ivory" style={{ paddingTop: 0 }} aria-label="Our services">
        <div className={`container ${styles.list}`}>
          {services.map((s, i) => (
            <article key={s.slug} id={s.slug} className={styles.item} data-flip={i % 2 ? 'true' : undefined} aria-labelledby={`${s.slug}-title`}>
              <div className={styles.media} data-reveal="image">
                <Picture slot={s.image} sizes="(min-width: 900px) 42vw, 92vw" />
              </div>
              <div className={styles.body}>
                <h2 id={`${s.slug}-title`} className={styles.title}>
                  {s.title}
                </h2>
                <p className={styles.detail}>{s.detail}</p>
                <h3 className={styles.k}>Good for</h3>
                <ul role="list" className={styles.for}>
                  {s.forWhom.map((f) => (
                    <li key={f}>
                      <Check aria-hidden="true" size={16} strokeWidth={2} />
                      {f}
                    </li>
                  ))}
                </ul>
                {s.fee ? (
                  <p className={styles.fee}>
                    <span className={styles.k}>Fee</span> {s.fee}
                  </p>
                ) : null}
                <div className={styles.actions}>
                  <ButtonLink to={enquiryPath({ program: s.enquiryLabel, intent: 'trial', format: s.format })}>
                    Enquire about {s.title}
                  </ButtonLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <CallStrip />
      <FinalCta title={['Start your practice', 'in Bhopal.']} />
    </div>
  );
}
