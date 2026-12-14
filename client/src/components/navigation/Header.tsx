import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from '../brand/Logo';
import { ButtonLink } from '../common/Button';
import { NAV, enquiryPath } from '../../lib/routes';
import { usePageLinks } from '../../content';
import { useScrollState } from '../../hooks/useScrollState';
import { useChrome } from '../../app/chrome';
import MobileMenu from './MobileMenu';
import TopBar from './TopBar';
import styles from './Header.module.css';

export default function Header() {
  const { scrolled, hidden } = useScrollState();
  const { tone } = useChrome();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const extra = usePageLinks('menu');

  useEffect(() => setOpen(false), [location.pathname]);

  const solid = scrolled && !open;
  const onDark = !solid && (tone === 'dark' || open);

  return (
    <>
    <TopBar />
    <header
      className={styles.header}
      data-solid={solid || undefined}
      data-hidden={(hidden && !open) || undefined}
      data-on-dark={onDark || undefined}
    >
      <div className={`container ${styles.bar}`}>
        <Link to="/" className={styles.brand} aria-label="Antarang Yoga Classes, home">
          <Logo variant="full" className={styles.logo} />
        </Link>

        <nav aria-label="Main" className={styles.nav}>
          <ul role="list" className={styles.links}>
            {[...NAV, ...extra].map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className={({ isActive }) => [styles.link, isActive && styles.active].filter(Boolean).join(' ')}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <ButtonLink to={enquiryPath({ intent: 'trial' })} className={styles.cta}>
            Book a class
          </ButtonLink>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
            <span className={styles.burger} data-open={open || undefined} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
      <MobileMenu open={open} onClose={() => setOpen(false)} returnFocusTo={toggleRef} />
    </header>
    </>
  );
}
