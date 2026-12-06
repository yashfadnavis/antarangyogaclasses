import { Link } from 'react-router-dom';
import { SampleTag } from '../common/Notices';
import { FORMAT_LABEL, WEEKDAYS, usePrograms, type Format, type ScheduleSlot } from '../../content';
import { enquiryPath } from '../../lib/routes';
import styles from './Timetable.module.css';

function endTime(start: string, mins: number) {
  const [h, m] = start.split(':').map(Number);
  const t = h * 60 + m + mins;
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function fmt12(t: string) {
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** Weekly timetable: a 7-column week on wide screens, a day-by-day list on phones. Booking is by enquiry. */
export default function Timetable({ slots, format, compact = false }: { slots: ScheduleSlot[]; format?: Format; compact?: boolean }) {
  const programs = new Map((usePrograms() ?? []).map((p) => [p.slug, p]));
  const shown = slots.filter((s) => !format || s.format === format).sort((a, b) => a.start.localeCompare(b.start));
  const anySample = shown.some((s) => s.sample);

  return (
    <div className={[styles.table, compact && styles.compact].filter(Boolean).join(' ')}>
      {anySample ? (
        <p className={styles.sampleNote}>
          <SampleTag show /> This timetable is sample data for design review and is not the real Antarang schedule.
        </p>
      ) : null}
      <div className={styles.week} role="list" aria-label="Weekly timetable">
        {WEEKDAYS.map((d) => {
          const day = shown.filter((s) => s.day === d.key);
          return (
            <section key={d.key} className={styles.day} role="listitem" aria-label={d.long}>
              <h3 className={styles.dayName}>
                <span className={styles.dayLong}>{d.long}</span>
                <span className={styles.dayShort} aria-hidden="true">
                  {d.short}
                </span>
              </h3>
              {day.length ? (
                <ul role="list" className={styles.slots}>
                  {day.map((s) => {
                    const p = programs.get(s.programSlug);
                    return (
                      <li key={s.id} className={styles.slot} data-format={s.format}>
                        <p className={`${styles.time} t-num`}>
                          <time>{fmt12(s.start)}</time>
                          <span className={styles.until}> to {fmt12(endTime(s.start, s.durationMin))}</span>
                        </p>
                        <p className={styles.prog}>
                          {p ? <Link to={`/programs/${p.slug}`}>{p.name}</Link> : s.programSlug}
                        </p>
                        <p className={styles.meta}>
                          <span className={styles.fmt}>{FORMAT_LABEL[s.format]}</span>
                          <span className="t-num">{s.durationMin} min</span>
                        </p>
                        {!compact ? (
                          <Link className={styles.ask} to={enquiryPath({ format: s.format, program: p?.name, intent: 'registration' })}>
                            Request a place<span className="visually-hidden"> in {p?.name} on {d.long} at {fmt12(s.start)}</span>
                          </Link>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className={styles.none}>No classes</p>
              )}
            </section>
          );
        })}
      </div>
      <p className={styles.footnote}>
        Places are confirmed by reply after you enquire. Requesting a place is not a confirmed booking.
      </p>
    </div>
  );
}
