import type { ElementType, ReactNode } from 'react';
import styles from './Lines.module.css';

type Props = {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  id?: string;
  /** Disable the reveal attribute (e.g. when a parent timeline animates the lines). */
  reveal?: boolean;
};

/**
 * Headline split into explicit lines, each inside an overflow mask so it can rise into view.
 * Line breaks are authored (not measured), so the composition is the same on every load.
 * On narrow screens lines may still wrap naturally inside their mask.
 */
export default function Lines({ as: Tag = 'h2', lines, className, id, reveal = true }: Props) {
  return (
    <Tag id={id} className={[styles.lines, className].filter(Boolean).join(' ')} data-reveal={reveal ? 'lines' : undefined}>
      {lines.map((l, i) => (
        <span className={`line ${styles.line}`} key={i}>
          <span className={styles.inner}>{l}</span>
          {i < lines.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}
