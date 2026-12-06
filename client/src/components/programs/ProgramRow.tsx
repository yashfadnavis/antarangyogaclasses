import { Link } from 'react-router-dom';
import { ContentImage } from '../media/RemoteImage';
import { SampleTag } from '../common/Notices';
import { formatList, LEVEL_LABEL, type Program } from '../../content';
import styles from './ProgramRow.module.css';

/** One program as an editorial index row: number-free, image in an arch, facts in a quiet line. */
export default function ProgramRow({ program, headingLevel = 3 }: { program: Program; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={styles.row} data-reveal="fade">
      <div className={styles.thumb}>
        <ContentImage url={program.imageUrl} alt={program.imageAlt} slot={`program-${program.slug}`} sizes="(min-width: 768px) 10rem, 28vw" />
      </div>
      <div className={styles.main}>
        <H className={styles.name}>
          <Link to={`/programs/${program.slug}`} className={styles.link}>
            {program.name}
          </Link>{' '}
          <SampleTag show={program.sample} />
        </H>
        <p className={styles.summary}>{program.summary}</p>
      </div>
      <dl className={styles.facts}>
        <div>
          <dt>Level</dt>
          <dd>{program.levels.map((l) => LEVEL_LABEL[l]).join(', ')}</dd>
        </div>
        {program.durationMin ? (
          <div>
            <dt>Length</dt>
            <dd className="t-num">{program.durationMin} min</dd>
          </div>
        ) : null}
        <div>
          <dt>Where</dt>
          <dd>{formatList(program.formats)}</dd>
        </div>
      </dl>
    </article>
  );
}
