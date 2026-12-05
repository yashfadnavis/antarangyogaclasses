import wordmark from '../../assets/brand/antarang-wordmark.svg?raw';
import full from '../../assets/brand/antarang-logo.svg?raw';
import styles from './Logo.module.css';

type Props = { variant?: 'wordmark' | 'full'; className?: string };

/** Owner-supplied logo (vector from "Antrang logo pdf.pdf"), coloured with currentColor. */
export default function Logo({ variant = 'wordmark', className }: Props) {
  return (
    <span
      className={[styles.logo, className].filter(Boolean).join(' ')}
      role="img"
      aria-label="Antarang Yoga Classes"
      dangerouslySetInnerHTML={{ __html: variant === 'full' ? full : wordmark }}
    />
  );
}
