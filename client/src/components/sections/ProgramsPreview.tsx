import Lines from '../motion/Lines';
import ProgramRow from '../programs/ProgramRow';
import { ButtonLink } from '../common/Button';
import { PendingNotice } from '../common/Notices';
import { selectPrograms } from '../../content';
import styles from './ProgramsPreview.module.css';

export default function ProgramsPreview() {
  const programs = selectPrograms();
  return (
    <section className={`section surface-ivory ${styles.wrap}`} aria-labelledby="programs-title">
      <div className="container">
        <div className={styles.head}>
          <Lines id="programs-title" className="t-h2" lines={['Find the class', 'that fits you.']} />
          <p className={`t-body ${styles.note}`} data-reveal="fade">
            Each program says who it is for, how long it lasts and where you can take it. Not sure? Tell us a little about yourself and
            we will suggest a place to start.
          </p>
        </div>

        {programs.length ? (
          <>
            <div className={styles.list}>
              {programs.slice(0, 4).map((p) => (
                <ProgramRow key={p.slug} program={p} />
              ))}
            </div>
            <div className={styles.more}>
              <ButtonLink to="/programs" variant="secondary">
                See all programs
              </ButtonLink>
            </div>
          </>
        ) : (
          <PendingNotice title="Our program list is being finalised.">
            Tell us your experience and the times that suit you, and we will tell you which classes are running.
          </PendingNotice>
        )}
      </div>
    </section>
  );
}
