import { useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Lines from '../components/motion/Lines';
import { ContentImage } from '../components/media/RemoteImage';
import Timetable from '../components/schedule/Timetable';
import { ButtonA, ButtonLink } from '../components/common/Button';
import { SampleTag } from '../components/common/Notices';
import FinalCta from '../components/sections/FinalCta';
import NotFound from './NotFound';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { formatList, LEVEL_LABEL, ONLINE_FORMAT_LABEL, selectSchedule, useProgram, type Program } from '../content';
import { enquiryPath } from '../lib/routes';
import { hasWhatsApp, whatsAppHref } from '../lib/contact';
import { breadcrumbJsonLd, SITE_NAME, SITE_URL, useSeo } from '../lib/seo';
import styles from './ProgramDetail.module.css';

export default function ProgramDetail() {
  const { slug } = useParams();
  const program = useProgram(slug);
  if (program === undefined) return <div className={styles.loading} aria-busy="true" />;
  if (program === null) return <NotFound />;
  return <Detail key={program.slug} p={program} />;
}

function Detail({ p }: { p: Program }) {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const path = `/programs/${p.slug}`;
  const jsonLd = useMemo(
    () => [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Programs', path: '/programs' },
        { name: p.name, path },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: p.name,
        description: p.seoDescription || p.summary,
        serviceType: 'Yoga class',
        provider: { '@type': 'Organization', name: SITE_NAME, ...(SITE_URL ? { url: SITE_URL } : {}) },
        ...(SITE_URL ? { url: `${SITE_URL}${path}` } : {}),
        ...(p.imageUrl ? { image: p.imageUrl } : {}),
        audience: { '@type': 'Audience', audienceType: p.levels.map((l) => LEVEL_LABEL[l]).join(', ') },
        availableChannel: p.formats.map((f) => ({ '@type': 'ServiceChannel', name: f === 'online' ? 'Online' : 'In the studio' })),
      },
    ],
    [p, path],
  );
  useSeo({ title: p.seoTitle || `${p.name} yoga`, path, description: p.seoDescription || p.summary, jsonLd, noindex: p.sample, image: p.imageUrl ?? undefined });

  const slots = selectSchedule().filter((s) => s.programSlug === p.slug);
  const waStudio = p.formats.includes('studio') ? whatsAppHref({ format: 'studio', program: p.name }) : null;
  const waOnline = p.formats.includes('online') ? whatsAppHref({ format: 'online', program: p.name }) : null;

  return (
    <div ref={scope}>
      <article>
        <header className={`surface-sand grain ${styles.head}`}>
          <div className={`container ${styles.headGrid}`}>
            <div className={styles.headCopy}>
              <nav aria-label="Breadcrumb" className={styles.crumbs}>
                <Link to="/programs">All programs</Link>
              </nav>
              <Lines as="h1" className={`t-h1 ${styles.title}`} lines={[p.name]} reveal={false} />
              <SampleTag show={p.sample} />
              <p className={`t-lead ${styles.summary}`}>{p.summary}</p>
              <dl className={styles.facts}>
                <div>
                  <dt>Suitable for</dt>
                  <dd>{p.levels.map((l) => LEVEL_LABEL[l]).join(', ')}</dd>
                </div>
                {p.durationMin ? (
                  <div>
                    <dt>Length</dt>
                    <dd className="t-num">{p.durationMin} minutes</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Where</dt>
                  <dd>{formatList(p.formats)}</dd>
                </div>
                {p.onlineFormats?.length ? (
                  <div>
                    <dt>Online as</dt>
                    <dd>{p.onlineFormats.map((f) => ONLINE_FORMAT_LABEL[f]).join(', ')}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
            <div className={styles.media}>
              <ContentImage url={p.imageUrl} alt={p.imageAlt} slot={`program-${p.slug}`} priority sizes="(min-width: 1024px) 34vw, 80vw" />
            </div>
          </div>
        </header>

        <div className="section surface-ivory">
          <div className={`container ${styles.bodyGrid}`}>
            <div className={`prose ${styles.prose}`}>
              {p.bodyHtml ? <div className="rich-text" dangerouslySetInnerHTML={{ __html: p.bodyHtml }} /> : null}
              {p.approach ? (
                <>
                  <h2 className="t-h3">How it is taught</h2>
                  <p>{p.approach}</p>
                </>
              ) : null}
              {p.benefits.length ? (
                <>
                  <h2 className="t-h3">What you can expect</h2>
                  <ul className={styles.bullets}>
                    {p.benefits.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </>
              ) : null}
              <p className={styles.disclaimer}>
                Everyone’s experience of yoga is different. If you have an injury or a health condition, please check with your doctor and tell
                your teacher before class.
              </p>
              {p.suitableFor.length ? (
                <>
                  <h2 className="t-h3">Who it suits</h2>
                  <ul className={styles.bullets}>
                    {p.suitableFor.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>

            <aside className={styles.enquire} aria-labelledby="enquire-title">
              <h2 id="enquire-title" className={styles.enquireTitle}>
                Join {p.name}
              </h2>
              <p className={styles.enquireNote}>Send a request and we will reply to confirm a time. It takes a minute.</p>
              <div className={styles.enquireActions}>
                {p.formats.includes('studio') ? <ButtonLink to={enquiryPath({ format: 'studio', program: p.name, intent: 'trial' })}>Request a studio class</ButtonLink> : null}
                {p.formats.includes('online') ? (
                  <ButtonLink to={enquiryPath({ format: 'online', program: p.name, intent: 'trial' })} variant={p.formats.includes('studio') ? 'secondary' : 'primary'}>
                    Request an online class
                  </ButtonLink>
                ) : null}
                {hasWhatsApp && (waStudio || waOnline) ? (
                  <ButtonA href={(waStudio ?? waOnline)!} variant="text">
                    Ask on WhatsApp
                  </ButtonA>
                ) : null}
              </div>
            </aside>
          </div>
        </div>

        {slots.length ? (
          <section className="section surface-ivory" aria-labelledby="when-title" style={{ paddingTop: 0 }}>
            <div className="container">
              <h2 id="when-title" className="t-h2" style={{ marginBottom: 'var(--space-6)', color: 'var(--teal)' }}>
                When it runs
              </h2>
              <Timetable slots={slots} />
            </div>
          </section>
        ) : null}
      </article>
      <FinalCta />
    </div>
  );
}
