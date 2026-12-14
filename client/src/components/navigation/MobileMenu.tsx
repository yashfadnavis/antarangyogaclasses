import { useEffect, useRef, type RefObject } from 'react';
import { NavLink } from 'react-router-dom';
import { NAV, SECONDARY_NAV, enquiryPath } from '../../lib/routes';
import { usePageLinks } from '../../content';
import { ButtonA, ButtonLink } from '../common/Button';
import { hasWhatsApp, whatsAppHref } from '../../lib/contact';
import { gsap, motionDisabled } from '../motion/gsap';
import SpiralLine from '../brand/SpiralLine';
import styles from './MobileMenu.module.css';

type Props = { open: boolean; onClose: () => void; returnFocusTo: RefObject<HTMLButtonElement | null> };

export default function MobileMenu({ open, onClose, returnFocusTo }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const extra = usePageLinks('menu');

  // Focus trap, Escape to close, scroll lock, focus return.
  useEffect(() => {
    if (!open) return;
    const el = panel.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusables = () => Array.from(el?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const f = focusables();
      // Keep the toggle (outside the panel) in the loop so the menu can be closed by keyboard.
      const toggle = returnFocusTo.current;
      const all = toggle ? [toggle, ...f] : f;
      const first = all[0];
      const last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    if (!motionDisabled() && el) {
      gsap.fromTo(el.querySelectorAll('[data-item]'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.9, ease: 'expo.out', delay: 0.15 });
    }

    const toggle = returnFocusTo.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      toggle?.focus();
    };
  }, [open, onClose, returnFocusTo]);

  const wa = whatsAppHref();

  return (
    <div
      id="mobile-menu"
      ref={panel}
      className={styles.menu}
      data-open={open || undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      hidden={!open}
    >
      <SpiralLine className={styles.spiral} turns={3.5} rotate={40} />
      <div className={`container ${styles.inner}`}>
        <nav aria-label="Mobile">
          <ul role="list" className={styles.primary}>
            <li data-item>
              <NavLink to="/" end className={({ isActive }) => (isActive ? styles.active : undefined)}>Home</NavLink>
            </li>
            {[...NAV, ...extra].map((n) => (
              <li key={n.to} data-item>
                <NavLink to={n.to} className={({ isActive }) => (isActive ? styles.active : undefined)}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <ul role="list" className={styles.secondary}>
            {SECONDARY_NAV.map((n) => (
              <li key={n.to} data-item>
                <NavLink to={n.to}>{n.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.cta} data-item>
          <ButtonLink to={enquiryPath({ intent: 'trial' })} size="lg">
            Book a class
          </ButtonLink>
          {hasWhatsApp && wa ? (
            <ButtonA href={wa} variant="ghost-light" size="lg">
              WhatsApp us
            </ButtonA>
          ) : null}
        </div>
      </div>
    </div>
  );
}
