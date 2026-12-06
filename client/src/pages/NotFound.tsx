import { Link } from 'react-router-dom';
import SpiralMark from '../components/brand/SpiralMark';
import { ButtonLink } from '../components/common/Button';
import { useHeaderTone } from '../app/chrome';
import { NAV } from '../lib/routes';
import { useHttpStatus, useSeo } from '../lib/seo';
import styles from './NotFound.module.css';

export default function NotFound() {
  useHeaderTone('dark');
  useHttpStatus(404);
  useSeo({ title: 'Page not found', path: '/404', description: 'This page could not be found.', noindex: true });
  return (
    <section className={`surface-deep ${styles.wrap}`} data-surface="dark" aria-labelledby="nf-title">
      <div className={`container ${styles.inner}`}>
        <SpiralMark className={styles.mark} />
        <h1 id="nf-title" className={`t-h1 ${styles.title}`}>
          This page has wandered off.
        </h1>
        <p className={styles.text}>The link may be old, or the address mistyped. Here are some places to start:</p>
        <ul role="list" className={styles.links}>
          {NAV.map((n) => (
            <li key={n.to}>
              <Link to={n.to}>{n.label}</Link>
            </li>
          ))}
        </ul>
        <ButtonLink to="/" variant="light">
          Back to the home page
        </ButtonLink>
      </div>
    </section>
  );
}
