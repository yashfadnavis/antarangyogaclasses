import Lines from '../motion/Lines';
import Picture from '../media/Picture';
import { ButtonLink } from '../common/Button';
import { SampleTag } from '../common/Notices';
import { selectInstructors } from '../../content';
import styles from './InstructorTeaser.module.css';

export default function InstructorTeaser() {
  const lead = selectInstructors()[0];

  return (
    <section className={`section surface-sand grain ${styles.wrap}`} aria-labelledby="teacher-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.portrait} data-reveal="image">
          <Picture slot={lead?.image.slot ?? 'instructor-lead'} sizes="(min-width: 1024px) 28vw, 70vw" />
        </div>

        <div className={styles.copy}>
          <Lines id="teacher-title" className="t-h2" lines={['Meet your', 'teacher.']} />
          {lead ? (
            <>
              <p className={styles.name}>
                {lead.name} <SampleTag show={lead.sample} />
              </p>
              <p className={styles.role}>{lead.role}</p>
              {lead.philosophy ? <blockquote className={styles.quote}>{lead.philosophy}</blockquote> : null}
              <p className={styles.intro}>{lead.intro[0]}</p>
              <ButtonLink to="/instructors" variant="secondary">
                About {lead.sample ? 'the instructor' : lead.name.split(' ')[0]}
              </ButtonLink>
            </>
          ) : (
            <>
              <p className={styles.intro}>
                The person guiding your practice matters. A full introduction to your teacher, their training and how they teach is coming
                soon.
              </p>
              <ButtonLink to="/contact" variant="secondary">
                Ask us about our teaching
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
