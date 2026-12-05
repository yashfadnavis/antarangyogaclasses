import Lines from '../motion/Lines';
import Picture from '../media/Picture';
import { ButtonLink } from '../common/Button';
import { ONLINE_FORMAT_LABEL, business, factValue } from '../../content';
import styles from './TwoWays.module.css';

const ONLINE_NOTES: Record<string, string> = {
  'live-group': 'Practise together on a video call at set times each week.',
  'live-1to1': 'Private sessions planned around you, at a time you choose.',
  'on-demand': 'Recorded classes you can follow whenever suits you.',
};

export default function TwoWays() {
  const formats = factValue(business.onlineFormats) ?? [];

  return (
    <section className={styles.wrap} aria-labelledby="two-ways-title">
      <div className={`container ${styles.head}`}>
        <Lines id="two-ways-title" className="t-h2" lines={['Two ways to practise,', 'one way of teaching.']} />
        <p className={`t-body ${styles.headNote}`} data-reveal="fade">
          Come to the studio, join live from home, or follow a recorded class. Choose what fits your week; you can always switch.
        </p>
      </div>

      <div className={styles.split}>
        <article className={`grain ${styles.studio}`} aria-labelledby="studio-title">
          <div className={styles.studioMedia} data-reveal="image">
            <Picture slot="studio" sizes="(min-width: 900px) 30vw, 80vw" />
          </div>
          <div className={styles.studioCopy}>
            <h3 id="studio-title" className="t-h2">In the studio</h3>
            <p className="t-body">
              Practise in person, with a teacher who can see you, guide you, and answer your questions as you go. A shared room, a
              steady rhythm, and the quiet focus of practising together.
            </p>
            <ButtonLink to="/studio" variant="primary">
              Explore studio classes
            </ButtonLink>
          </div>
        </article>

        <article className={styles.online} data-surface="dark" aria-labelledby="online-title">
          <div className={styles.onlineCopy}>
            <h3 id="online-title" className="t-h2">Online</h3>
            <p className={`t-body ${styles.onlineLead}`}>The same teaching, wherever you are.</p>
            <ul role="list" className={styles.formats}>
              {formats.map((f) => (
                <li key={f}>
                  <span className={styles.formatName}>{ONLINE_FORMAT_LABEL[f]}</span>
                  <span className={styles.formatNote}>{ONLINE_NOTES[f]}</span>
                </li>
              ))}
            </ul>
            <ButtonLink to="/online" variant="light">
              Explore online classes
            </ButtonLink>
          </div>
          <div className={styles.screen} data-reveal="image">
            <Picture slot="online" sizes="(min-width: 900px) 22vw, 60vw" />
          </div>
        </article>
      </div>
    </section>
  );
}
