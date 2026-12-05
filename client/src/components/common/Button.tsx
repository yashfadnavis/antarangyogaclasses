import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'light' | 'ghost-light' | 'text' | 'text-light';
type Common = { variant?: Variant; icon?: ReactNode; className?: string; children: ReactNode; size?: 'md' | 'lg' };

const cls = (v: Variant, size: 'md' | 'lg', extra?: string) =>
  [styles.btn, styles[v], size === 'lg' && styles.lg, extra].filter(Boolean).join(' ');

function Inner({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <>
      <span className={styles.label}>{children}</span>
      {icon ? <span className={styles.icon} aria-hidden="true">{icon}</span> : null}
    </>
  );
}

/** Internal route link styled as a button. */
export function ButtonLink({ variant = 'primary', icon, className, children, size = 'md', ...rest }: Common & LinkProps) {
  return (
    <Link className={cls(variant, size, className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </Link>
  );
}

/** External link (WhatsApp, tel:, mailto:). Opens new tab only for http(s) links. */
export function ButtonA({ variant = 'primary', icon, className, children, size = 'md', href, ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const external = href?.startsWith('http');
  return (
    <a className={cls(variant, size, className)} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      <Inner icon={icon}>{children}</Inner>
      {external ? <span className="visually-hidden"> (opens in a new tab)</span> : null}
    </a>
  );
}

export function Button({ variant = 'primary', icon, className, children, size = 'md', type = 'button', ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={cls(variant, size, className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
}
