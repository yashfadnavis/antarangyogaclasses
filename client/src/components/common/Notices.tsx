import type { ReactNode } from 'react';
import { ButtonA, ButtonLink } from './Button';
import { hasWhatsApp, whatsAppHref } from '../../lib/contact';
import { enquiryPath } from '../../lib/routes';
import SpiralMark from '../brand/SpiralMark';
import styles from './Notices.module.css';

/** Honest empty state for content the owner has not confirmed yet. */
export function PendingNotice({
  title,
  children,
  format,
  tone = 'light',
}: {
  title: string;
  children?: ReactNode;
  format?: 'studio' | 'online';
  tone?: 'light' | 'dark';
}) {
  const wa = whatsAppHref({ format });
  return (
    <div className={[styles.pending, tone === 'dark' && styles.dark].filter(Boolean).join(' ')} data-reveal="fade">
      <SpiralMark className={styles.mark} />
      <div>
        <p className={styles.title}>{title}</p>
        {children ? <div className={styles.body}>{children}</div> : null}
        <div className={styles.actions}>
          <ButtonLink to={enquiryPath({ format })} variant={tone === 'dark' ? 'light' : 'primary'}>
            Ask us
          </ButtonLink>
          {hasWhatsApp && wa ? (
            <ButtonA href={wa} variant={tone === 'dark' ? 'ghost-light' : 'secondary'}>
              WhatsApp us
            </ButtonA>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Development-only marker on sample (demo) content. */
export function SampleTag({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span className={styles.sample} title="Sample content shown in development only. Not real Antarang information.">
      Sample
    </span>
  );
}

export function Chip({ children, tone = 'sand' }: { children: ReactNode; tone?: 'sand' | 'deep' | 'outline' }) {
  return <span className={[styles.chip, styles[`chip-${tone}`]].join(' ')}>{children}</span>;
}
