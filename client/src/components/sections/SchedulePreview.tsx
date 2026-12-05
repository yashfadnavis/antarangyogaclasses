import Lines from '../motion/Lines';
import Timetable from '../schedule/Timetable';
import { ButtonLink } from '../common/Button';
import { PendingNotice } from '../common/Notices';
import { business, factValue, selectSchedule } from '../../content';
import { enquiryPath } from '../../lib/routes';
import styles from './SchedulePreview.module.css';

export default function SchedulePreview() {
  const slots = selectSchedule();
  const trial = factValue(business.trialOffer);

  return (
    <section className={`section surface-ivory ${styles.wrap}`} aria-labelledby="week-title">
      <div className="container">
        <div className={styles.head}>
          <Lines id="week-title" className="t-h2" lines={['A week at Antarang.']} />
          <div className={styles.headSide} data-reveal="fade">
            {trial ? (
              <p className={styles.trial}>
                <strong>{trial.title}.</strong> {trial.detail}
              </p>
            ) : (
              <p className={styles.note}>New here? Ask for a trial class and we will find a time that works for you.</p>
            )}
            <div className={styles.actions}>
              <ButtonLink to={enquiryPath({ intent: 'trial' })}>Request a trial class</ButtonLink>
              <ButtonLink to="/schedule" variant="secondary">
                Schedule & pricing
              </ButtonLink>
            </div>
          </div>
        </div>

        {slots.length ? (
          <Timetable slots={slots} compact />
        ) : (
          <PendingNotice title="Our weekly timetable is being finalised.">
            Studio and online class times will be listed here. Ask us for the current timings in the meantime.
          </PendingNotice>
        )}
      </div>
    </section>
  );
}
