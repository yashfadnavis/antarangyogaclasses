import { useRef } from 'react';
import PageHeader from '../components/common/PageHeader';
import Lines from '../components/motion/Lines';
import Picture from '../components/media/Picture';
import Timetable from '../components/schedule/Timetable';
import ProgramRow from '../components/programs/ProgramRow';
import { ButtonLink } from '../components/common/Button';
import { PendingNotice } from '../components/common/Notices';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { useHeaderTone } from '../app/chrome';
import { ONLINE_FORMAT_LABEL, business, factValue, filterPrograms, usePrograms, selectSchedule, type OnlineFormat } from '../content';
import { enquiryPath } from '../lib/routes';
import { useSeo } from '../lib/seo';
import { gallery } from '../content';
import styles from './Online.module.css';

const FORMAT_DETAIL: Record<OnlineFormat, { lead: string; points: string[] }> = {
  'live-group': {
    lead: 'Practise together, live, at set times each week.',
    points: ['Join a video call at the scheduled time', 'Your teacher guides the class in real time', 'Ask questions as you go'],
  },
  'live-1to1': {
    lead: 'A private session built around you.',
    points: ['Choose a time that suits you', 'A practice planned for your goals and experience', 'Personal feedback in every session'],
  },
  'on-demand': {
    lead: 'Recorded classes for the days your schedule is full.',
    points: ['Practise whenever you like', 'Repeat a class as often as you want', 'Useful alongside live classes'],
  },
};

const HOW = [
  { title: 'Choose a format', text: 'Live group, one-to-one, or recorded. Not sure? Tell us and we will suggest one.' },
  { title: 'Send a request', text: 'Pick a program and a time. We reply to confirm and explain how to pay.' },
  { title: 'Get your joining details', text: 'For live classes we send the link before the session. For recorded classes, you get access to the videos.' },
  { title: 'Set up your space', text: 'A mat-sized space, a screen you can see from the floor, and a steady connection.' },
];

export default function Online() {
  useHeaderTone('dark');
  useSeo({
    title: 'Online yoga classes',
    path: '/online',
    description: 'Practise yoga online with Antarang: live group classes, live one-to-one sessions and recorded classes you can follow any time, from anywhere.',
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  const formats = factValue(business.onlineFormats) ?? [];
  const platform = factValue(business.onlinePlatform);
  const programs = filterPrograms(usePrograms() ?? [], { format: 'online' });
  const slots = selectSchedule().filter((s) => s.format === 'online');

  return (
    <div ref={scope}>
      <PageHeader
        tone="deep"
        title={['Practise online,', 'wherever you are.']}
        crumbs={[{ to: '/online', label: 'Online' }]}
        intro="The same teaching as the studio, wherever you are: join live, book a private session, or follow a recorded class when it suits you."
        aside={
          <div className={styles.screen} data-reveal="image">
            <Picture slot="online" priority sizes="(min-width: 1024px) 26vw, 70vw" />
          </div>
        }
      >
        <div className={styles.headActions} data-reveal="fade">
          <ButtonLink to={enquiryPath({ format: 'online', intent: 'trial' })}>
            Request an online class
          </ButtonLink>
        </div>
      </PageHeader>

      <section className="section surface-sand" aria-labelledby="screens-title">
        <div className="container">
          <Lines id="screens-title" className={`t-h2 ${styles.h2}`} lines={['On your phone', 'or your laptop.']} />
          <p className={styles.screensIntro} data-reveal="fade">
            Real moments from our live online classes: one-to-one sessions and small groups, joined from a phone or a laptop at home.
          </p>
          <ul role="list" className={styles.screens}>
            {gallery
              .filter((g) => g.group === 'online')
              .map((g) => (
                <li key={g.id} data-reveal="image">
                  <Picture slot={g.image.slot} sizes="(min-width: 900px) 22vw, 45vw" />
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section className="section surface-ivory" aria-labelledby="formats-title">
        <div className="container">
          <Lines id="formats-title" className={`t-h2 ${styles.h2}`} lines={['Three ways to join.']} />
          <div className={styles.formats}>
            {formats.map((f, i) => (
              <article key={f} className={styles.format} data-reveal="fade" aria-labelledby={`f-${f}`}>
                <span className={styles.formatNum} aria-hidden="true">
                  {['i', 'ii', 'iii'][i]}
                </span>
                <h3 id={`f-${f}`} className={styles.formatTitle}>
                  {ONLINE_FORMAT_LABEL[f]}
                </h3>
                <p className={styles.formatLead}>{FORMAT_DETAIL[f].lead}</p>
                <ul className={styles.points}>
                  {FORMAT_DETAIL[f].points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <ButtonLink to={enquiryPath({ format: 'online', online: f, intent: 'enquiry' })} variant="text">
                  Ask about {ONLINE_FORMAT_LABEL[f].toLowerCase()}
                </ButtonLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface-sand grain" aria-labelledby="how-title">
        <div className={`container ${styles.howGrid}`}>
          <div>
            <Lines id="how-title" className={`t-h2 ${styles.h2}`} lines={['How it works.']} />
            <p className={styles.muted} data-reveal="fade">
              {platform
                ? `Live classes run on ${platform}.`
                : 'Live classes run on a video-call app; we send everything you need to join after you register.'}
            </p>
          </div>
          <ol role="list" className={styles.how}>
            {HOW.map((h, i) => (
              <li key={h.title} data-reveal="fade">
                <span className={styles.howNum} aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className={styles.howTitle}>{h.title}</h3>
                  <p className={styles.muted}>{h.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section surface-ivory" aria-labelledby="online-programs">
        <div className="container">
          <Lines id="online-programs" className={`t-h2 ${styles.h2}`} lines={['Online programs.']} />
          {programs.length ? (
            <div className={styles.list}>
              {programs.map((p) => (
                <ProgramRow key={p.slug} program={p} />
              ))}
            </div>
          ) : (
            <PendingNotice title="Online programs are being finalised." format="online" />
          )}
        </div>
      </section>

      <section className="section surface-ivory" aria-labelledby="online-times" style={{ paddingTop: 0 }}>
        <div className="container">
          <Lines id="online-times" className={`t-h2 ${styles.h2}`} lines={['Live class times.']} />
          {slots.length ? <Timetable slots={slots} /> : <PendingNotice title="Live class times are being finalised." format="online" />}
          <p className={styles.tz}>All times are Indian Standard Time (IST, UTC+5:30).</p>
        </div>
      </section>

      <FinalCta title={['Roll out your mat.', 'We will meet you there.']} />
    </div>
  );
}
