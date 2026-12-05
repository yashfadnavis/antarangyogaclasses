import { useRef } from 'react';
import PageHeader from '../components/common/PageHeader';
import Lines from '../components/motion/Lines';
import Picture from '../components/media/Picture';
import Timetable from '../components/schedule/Timetable';
import ProgramRow from '../components/programs/ProgramRow';
import { ButtonA, ButtonLink } from '../components/common/Button';
import { PendingNotice } from '../components/common/Notices';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { business, factValue, filterPrograms, selectPrograms, selectSchedule } from '../content';
import { enquiryPath } from '../lib/routes';
import { useSeo } from '../lib/seo';
import styles from './Studio.module.css';

const FIRST_VISIT = [
  { title: 'Send a request', text: 'Choose a class and a time that suits you. We reply to confirm your place.' },
  { title: 'Arrive a little early', text: 'Ten minutes is enough to settle in, meet your teacher and mention any injuries.' },
  { title: 'Practise at your pace', text: 'Your teacher will offer simpler and stronger options. Rest whenever you need to.' },
  { title: 'Stay for the stillness', text: 'Each class ends with rest. It is often the part people remember most.' },
];

export default function Studio() {
  useSeo({
    title: 'Studio yoga classes',
    path: '/studio',
    description: 'Practise yoga in person at the Antarang studio. Classes for beginners to experienced practitioners, taught with personal attention.',
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  const programs = filterPrograms(selectPrograms(), { format: 'studio' });
  const slots = selectSchedule().filter((s) => s.format === 'studio');
  const address = factValue(business.address);
  const directions = factValue(business.directions);
  const facilities = factValue(business.studioFacilities);
  const mapLink = factValue(business.mapLink);
  const mapEmbed = factValue(business.mapEmbedUrl);

  return (
    <div ref={scope}>
      <PageHeader
        tone="sand"
        title={['Practise in', 'the studio.']}
        crumbs={[{ to: '/studio', label: 'Studio' }]}
        intro="A room set aside for practice, a teacher who can see you, and the steady focus that comes from practising alongside others."
        aside={
          <div className={styles.headMedia} data-reveal="image">
            <Picture slot="studio" priority sizes="(min-width: 1024px) 30vw, 80vw" />
          </div>
        }
      >
        <div className={styles.headActions} data-reveal="fade">
          <ButtonLink to={enquiryPath({ format: 'studio', intent: 'trial' })}>Request a studio class</ButtonLink>
          <ButtonLink to="#studio-timetable" variant="secondary">
            See studio times
          </ButtonLink>
        </div>
      </PageHeader>

      <section className="section surface-ivory" aria-labelledby="first-visit">
        <div className={`container ${styles.visitGrid}`}>
          <div>
            <Lines id="first-visit" className="t-h2" lines={['Your first visit.']} />
            <p className={`t-body ${styles.muted}`} data-reveal="fade">
              Nervous about your first class? Most people are. Here is what happens.
            </p>
          </div>
          <ol role="list" className={styles.steps}>
            {FIRST_VISIT.map((s, i) => (
              <li key={s.title} data-reveal="fade">
                <span className={styles.stepNum} aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className={styles.stepTitle}>{s.title}</h3>
                  <p className={styles.muted}>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section surface-sand grain" aria-labelledby="studio-programs">
        <div className="container">
          <Lines id="studio-programs" className={`t-h2 ${styles.h2}`} lines={['Studio programs.']} />
          {programs.length ? (
            <div className={styles.list}>
              {programs.map((p) => (
                <ProgramRow key={p.slug} program={p} />
              ))}
            </div>
          ) : (
            <PendingNotice title="Studio programs are being finalised." format="studio">
              Ask us which classes are running and we will help you choose.
            </PendingNotice>
          )}
        </div>
      </section>

      <section id="studio-timetable" className="section surface-ivory" aria-labelledby="studio-times">
        <div className="container">
          <Lines id="studio-times" className={`t-h2 ${styles.h2}`} lines={['Studio timetable.']} />
          {slots.length ? (
            <Timetable slots={slots} />
          ) : (
            <PendingNotice title="The studio timetable is being finalised." format="studio" />
          )}
        </div>
      </section>

      <section className="section surface-ivory" aria-labelledby="getting-here" style={{ paddingTop: 0 }}>
        <div className={`container ${styles.visitGrid}`}>
          <div>
            <Lines id="getting-here" className={`t-h2 ${styles.h2}`} lines={['Finding us.']} />
          </div>
          <div className={styles.location}>
            {address ? (
              <address className={styles.address}>
                {address.line1}
                {address.line2 ? <><br />{address.line2}</> : null}
                <br />
                {address.city}, {address.region} {address.postalCode}
              </address>
            ) : (
              <PendingNotice title="Studio address to be announced." format="studio">
                We will share the address and directions when you enquire.
              </PendingNotice>
            )}
            {directions ? <p className={styles.muted}>{directions}</p> : null}
            {facilities?.length ? (
              <ul className={styles.facilities}>
                {facilities.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            ) : null}
            {mapLink ? (
              <ButtonA href={mapLink} variant="secondary">
                Open in Google Maps
              </ButtonA>
            ) : null}
            {mapEmbed ? (
              <iframe
                className={styles.map}
                src={mapEmbed}
                title="Map showing the Antarang studio location"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : null}
          </div>
        </div>
      </section>

      <FinalCta title={['See you', 'on the mat.']} />
    </div>
  );
}
