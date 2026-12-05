import { useRef, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import Lines from '../components/motion/Lines';
import Timetable from '../components/schedule/Timetable';
import PriceList from '../components/schedule/PriceList';
import { PendingNotice } from '../components/common/Notices';
import { ButtonLink } from '../components/common/Button';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { business, factValue, selectPricing, selectSchedule, type Format } from '../content';
import { enquiryPath } from '../lib/routes';
import { useSeo } from '../lib/seo';
import styles from './Schedule.module.css';

export default function Schedule() {
  useSeo({
    title: 'Schedule and pricing',
    path: '/schedule',
    description: 'Weekly timetable for studio and online yoga classes, with prices, packages and trial classes at Antarang Yoga Classes.',
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const [format, setFormat] = useState<Format | undefined>();

  const slots = selectSchedule();
  const plans = selectPricing();
  const trial = factValue(business.trialOffer);
  const policy = factValue(business.cancellationPolicy);
  const hasBoth = slots.some((s) => s.format === 'studio') && slots.some((s) => s.format === 'online');

  return (
    <div ref={scope}>
      <PageHeader
        title={['Schedule', '& pricing.']}
        crumbs={[{ to: '/schedule', label: 'Schedule & Pricing' }]}
        intro="Find a class that fits your week, in the studio or online. To join, send a request and we will reply to confirm your place."
      >
        <div data-reveal="fade">
          <ButtonLink to={enquiryPath({ intent: 'trial' })}>Request a trial class</ButtonLink>
        </div>
      </PageHeader>

      <section className="section surface-ivory" aria-labelledby="timetable-title" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className={styles.head}>
            <Lines id="timetable-title" className={`t-h2 ${styles.h2}`} lines={['This week.']} />
            {hasBoth ? (
              <div className={styles.toggle} role="group" aria-label="Show classes">
                {([undefined, 'studio', 'online'] as const).map((f) => (
                  <button key={f ?? 'all'} type="button" aria-pressed={format === f} onClick={() => setFormat(f)}>
                    {f === 'studio' ? 'Studio' : f === 'online' ? 'Online' : 'All classes'}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {slots.length ? (
            <>
              <Timetable slots={slots} format={format} />
              <p className={styles.legend}>
                <span className={styles.studioKey} aria-hidden="true" /> Studio
                <span className={styles.onlineKey} aria-hidden="true" /> Online, live. All times IST.
              </p>
            </>
          ) : (
            <PendingNotice title="Our weekly timetable is being finalised.">
              Studio and online class times will be published here. Ask us for the current timings in the meantime.
            </PendingNotice>
          )}
        </div>
      </section>

      <section className="section surface-sand grain" aria-labelledby="pricing-title">
        <div className="container">
          <Lines id="pricing-title" className={`t-h2 ${styles.h2}`} lines={['Pricing.']} />
          {trial ? (
            <p className={`t-lead ${styles.trial}`} data-reveal="fade">
              <strong>{trial.title}.</strong> {trial.detail} {trial.terms ? <span className={styles.terms}>{trial.terms}</span> : null}
            </p>
          ) : null}
          {plans.length ? (
            <PriceList plans={plans} />
          ) : (
            <PendingNotice title="Prices and packages are being finalised.">
              Ask us and we will share current prices for studio and online classes, one-to-one sessions and trial classes.
            </PendingNotice>
          )}
          <div className={styles.policies}>
            <h3 className={styles.h3}>Booking and cancellation</h3>
            <p className={styles.muted}>
              {policy ??
                'Places are confirmed when we reply to your request. If you cannot make a class, let us know as early as you can; our full cancellation policy will be published here.'}
            </p>
          </div>
        </div>
      </section>

      <FinalCta title={['Found a time', 'that works?']} />
    </div>
  );
}
