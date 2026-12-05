import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Lines from '../motion/Lines';
import SpiralLine from '../brand/SpiralLine';
import styles from './PageHeader.module.css';

type Props = {
  title: string[];
  intro?: ReactNode;
  tone?: 'ivory' | 'sand' | 'deep';
  crumbs?: { to: string; label: string }[];
  children?: ReactNode;
  aside?: ReactNode;
};

/** Opening block for internal pages. The h1 rises in; a quiet spiral sits in the corner. */
export default function PageHeader({ title, intro, tone = 'ivory', crumbs, children, aside }: Props) {
  return (
    <header className={[styles.header, styles[tone], tone === 'sand' && 'grain'].filter(Boolean).join(' ')} data-surface={tone === 'deep' ? 'dark' : undefined}>
      <SpiralLine className={styles.spiral} turns={3} rotate={120} />
      <div className={`container ${styles.inner} ${aside ? styles.withAside : ''}`}>
        <div className={styles.main}>
          {crumbs?.length ? (
            <nav aria-label="Breadcrumb" className={styles.crumbs}>
              <ol role="list">
                <li>
                  <Link to="/">Home</Link>
                </li>
                {crumbs.map((c, i) => (
                  <li key={c.to}>
                    {i === crumbs.length - 1 ? <span aria-current="page">{c.label}</span> : <Link to={c.to}>{c.label}</Link>}
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
          {/* Above the fold: CSS entrance, never gated on JS (keeps LCP fast). */}
          <Lines as="h1" className={`t-h1 ${styles.title}`} lines={title} reveal={false} />
          {intro ? (
            <div className={`t-lead ${styles.intro}`}>
              {intro}
            </div>
          ) : null}
          {children}
        </div>
        {aside ? <div className={styles.aside}>{aside}</div> : null}
      </div>
    </header>
  );
}
