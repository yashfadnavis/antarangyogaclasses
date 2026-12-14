import Lines from '../motion/Lines';
import Picture from '../media/Picture';
import { ButtonLink } from '../common/Button';
import { SampleTag } from '../common/Notices';
import { selectInstructors } from '../../content';
import styles from './InstructorTeaser.module.css';

export default function InstructorTeaser() {
  const team = selectInstructors().slice(0, 2);

  return (
    <section className={`section surface-sand grain ${styles.wrap}`} aria-labelledby="teacher-title">
      <div className="container">
        <div className={styles.head}>
          <Lines id="teacher-title" className="t-h2" lines={team.length > 1 ? ['Meet your', 'teachers.'] : ['Meet your', 'teacher.']} />
          {team.length ? (
            <ButtonLink to="/instructors" variant="secondary">
              {team.length > 1 ? 'Meet the teachers' : `About ${team[0].sample ? 'the instructor' : team[0].name.split(' ')[0]}`}
            </ButtonLink>
          ) : null}
        </div>

        {team.length ? (
          <div className={styles.team}>
            {team.map((t) => (
              <article key={t.id} className={styles.person}>
                <div className={styles.portrait} data-reveal="image">
                  <Picture slot={t.image.slot} sizes="(min-width: 1024px) 22rem, 70vw" />
                </div>
                <div className={styles.copy}>
                  <h3 className={styles.name}>
                    {t.name} <SampleTag show={t.sample} />
                  </h3>
                  <p className={styles.role}>{t.role}</p>
                  <p className={styles.intro}>{t.intro[0]}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.copy}>
            <p className={styles.intro}>
              The person guiding your practice matters. A full introduction to your teacher, their training and how they teach is coming soon.
            </p>
            <ButtonLink to="/contact" variant="secondary">
              Ask us about our teaching
            </ButtonLink>
          </div>
        )}
      </div>
    </section>
  );
}
