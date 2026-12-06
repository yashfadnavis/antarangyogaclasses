import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { business, faq, isConfirmed, type Fact, type FaqItem } from '../content';
import { useSeo } from '../lib/seo';
import styles from './Faq.module.css';

const GROUPS: FaqItem['group'][] = ['Classes in Bhopal', 'Getting started', 'Online', 'Studio', 'Booking & policies'];

/** True when an answer relies on business facts the owner hasn't confirmed yet. */
const needsConfirmation = (f: FaqItem) => Boolean(f.dependsOn?.some((k) => !isConfirmed(business[k] as Fact<unknown>)));

export default function Faq() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq
        .filter((f) => !needsConfirmation(f))
        .map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    }),
    [],
  );
  useSeo({
    title: 'Frequently asked questions',
    path: '/faq',
    description: 'Answers about starting yoga, what to wear and bring, online classes, booking and policies at Antarang Yoga Classes.',
    jsonLd,
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope}>
      <PageHeader
        title={['Questions,', 'answered.']}
        crumbs={[{ to: '/faq', label: 'FAQ' }]}
        intro={
          <>
            Can’t find what you need? <Link to="/contact">Ask us directly</Link> and we will reply.
          </>
        }
      />
      <section className="section surface-ivory" style={{ paddingTop: 0 }}>
        <div className={`container ${styles.grid}`}>
          <nav className={styles.toc} aria-label="FAQ topics">
            <ul role="list">
              {GROUPS.map((g) => (
                <li key={g}>
                  <a href={`#faq-${g.replace(/\W+/g, '-').toLowerCase()}`}>{g}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            {GROUPS.map((g) => (
              <section key={g} id={`faq-${g.replace(/\W+/g, '-').toLowerCase()}`} className={styles.group} aria-labelledby={`h-${g}`}>
                <h2 id={`h-${g}`} className={styles.groupTitle}>
                  {g}
                </h2>
                {faq
                  .filter((f) => f.group === g)
                  .map((f) => (
                    <details key={f.id} className={styles.item}>
                      <summary className={styles.q}>
                        <span>{f.question}</span>
                        <span className={styles.icon} aria-hidden="true" />
                      </summary>
                      <div className={styles.a}>
                        <p>{f.answer}</p>
                        {needsConfirmation(f) ? (
                          <p className={styles.pending}>
                            We are confirming the details for this answer. <Link to="/contact">Ask us</Link> and we will tell you.
                          </p>
                        ) : null}
                      </div>
                    </details>
                  ))}
              </section>
            ))}
          </div>
        </div>
      </section>
      <FinalCta title={['Still wondering?', 'Just ask.']} />
    </div>
  );
}
