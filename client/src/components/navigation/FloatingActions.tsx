import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, Phone, CalendarCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contact, hasWhatsApp, telHref, whatsAppHref } from '../../lib/contact';
import { enquiryPath } from '../../lib/routes';
import { useScrollState } from '../../hooks/useScrollState';
import styles from './FloatingActions.module.css';

/**
 * Mobile: sticky two-button bar (Book · WhatsApp/Call/Ask) after the first screen.
 * Desktop: a floating WhatsApp button, only when a real number is configured.
 */
export default function FloatingActions() {
  const { pastHero } = useScrollState();
  const { pathname } = useLocation();
  const onContact = pathname.startsWith('/contact');
  const wa = whatsAppHref();
  const formNearby = useFormNearby(pathname);
  const show = pastHero && !onContact && !formNearby;

  return (
    <>
      <div className={styles.bar} data-visible={show || undefined} aria-hidden={!show || undefined}>
        <Link to={enquiryPath({ intent: 'trial' })} className={`${styles.barBtn} ${styles.primary}`} tabIndex={show ? 0 : -1}>
          <CalendarCheck aria-hidden="true" size={18} strokeWidth={1.6} />
          Book a class
        </Link>
        {hasWhatsApp && wa ? (
          <a href={wa} target="_blank" rel="noopener noreferrer" className={styles.barBtn} tabIndex={show ? 0 : -1}>
            <MessageCircle aria-hidden="true" size={18} strokeWidth={1.6} />
            WhatsApp
          </a>
        ) : contact.phone ? (
          <a href={telHref(contact.phone)} className={styles.barBtn} tabIndex={show ? 0 : -1}>
            <Phone aria-hidden="true" size={18} strokeWidth={1.6} />
            Call us
          </a>
        ) : (
          <Link to="/schedule" className={styles.barBtn} tabIndex={show ? 0 : -1}>
            Timetable
          </Link>
        )}
      </div>

      {hasWhatsApp && wa ? (
        <a href={wa} target="_blank" rel="noopener noreferrer" className={styles.float} data-visible={pastHero || undefined}>
          <MessageCircle aria-hidden="true" size={24} strokeWidth={1.6} />
          <span className="visually-hidden">Message us on WhatsApp (opens in a new tab)</span>
        </a>
      ) : null}
    </>
  );
}

/**
 * True while an on-page form is in view (elements marked data-hide-floating) or a text field has focus:
 * the bar would cover the form, and on phones the open keyboard leaves no room for it.
 */
function useFormNearby(pathname: string) {
  const [inView, setInView] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const targets = document.querySelectorAll('[data-hide-floating]');
    if (!targets.length || !('IntersectionObserver' in window)) {
      setInView(false);
      return;
    }
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target));
      setInView(visible.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    const isField = (el: EventTarget | null) => el instanceof HTMLElement && el.matches('input:not([type=checkbox]):not([type=radio]), textarea, select');
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const onOut = (e: FocusEvent) => isField(e.target) && setTyping(false);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);

  return inView || typing;
}
