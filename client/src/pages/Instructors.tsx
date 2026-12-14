import { useMemo, useRef } from 'react';
import PageHeader from '../components/common/PageHeader';
import Picture from '../components/media/Picture';
import { PendingNotice, SampleTag } from '../components/common/Notices';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { selectInstructors } from '../content';
import { useSeo } from '../lib/seo';
import styles from './Instructors.module.css';

export default function Instructors() {
  const team = selectInstructors();
  // Person schema only for confirmed, non-sample instructors.
  const jsonLd = useMemo(
    () =>
      team
        .filter((t) => !t.sample)
        .map((t) => ({ '@context': 'https://schema.org', '@type': 'Person', name: t.name, jobTitle: t.role, worksFor: { '@type': 'Organization', name: 'Antarang Yoga Classes' } })),
    [team],
  );
  useSeo({
    title: 'Our instructors',
    path: '/instructors',
    description: 'Meet the teachers at Antarang Yoga Classes: their training, experience and approach to teaching yoga.',
    jsonLd,
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope}>
      <PageHeader
        title={['The people', 'who guide you.']}
        crumbs={[{ to: '/instructors', label: 'Instructors' }]}
        intro="Antarang Yoga Classes was founded by Megha Fadnavis. Here is who you will practise with."
      />
      <section className="section surface-ivory" style={{ paddingTop: 0 }} aria-label="Instructors">
        <div className="container">
          {team.length ? (
            team.map((t, i) => (
              <article key={t.id} className={styles.person} data-flip={i % 2 === 1 || undefined} aria-labelledby={`t-${t.id}`}>
                <div className={styles.portrait} data-reveal="image">
                  <Picture slot={t.image.slot} sizes="(min-width: 1024px) 32vw, 80vw" />
                </div>
                <div className={styles.copy}>
                  <h2 id={`t-${t.id}`} className={styles.name}>
                    {t.name} <SampleTag show={t.sample} />
                  </h2>
                  <p className={styles.role}>{t.role}</p>
                  {t.philosophy ? <blockquote className={styles.quote}>{t.philosophy}</blockquote> : null}
                  {t.intro.map((p, j) => (
                    <p key={j} className={styles.muted}>
                      {p}
                    </p>
                  ))}
                  {t.qualifications.length ? (
                    <div className={styles.quals}>
                      <h3 className={styles.h3}>Training and qualifications</h3>
                      <ul>
                        {t.qualifications.map((q) => (
                          <li key={q}>{q}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {t.experienceYears ? <p className={styles.muted}>More than {t.experienceYears} years of teaching.</p> : null}
                </div>
              </article>
            ))
          ) : (
            <PendingNotice title="Instructor profiles are coming soon.">
              We are preparing proper introductions, including training and qualifications. Ask us anything about how we teach in the
              meantime.
            </PendingNotice>
          )}
        </div>
      </section>
      <FinalCta />
    </div>
  );
}
