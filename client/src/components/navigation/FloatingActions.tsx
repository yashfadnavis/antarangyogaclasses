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

  return (
    <>
      <div className={styles.bar} data-visible={(pastHero && !onContact) || undefined} aria-hidden={!(pastHero && !onContact) || undefined}>
        <Link to={enquiryPath({ intent: 'trial' })} className={`${styles.barBtn} ${styles.primary}`} tabIndex={pastHero && !onContact ? 0 : -1}>
          <CalendarCheck aria-hidden="true" size={18} strokeWidth={1.6} />
          Book a class
        </Link>
        {hasWhatsApp && wa ? (
          <a href={wa} target="_blank" rel="noopener noreferrer" className={styles.barBtn} tabIndex={pastHero && !onContact ? 0 : -1}>
            <MessageCircle aria-hidden="true" size={18} strokeWidth={1.6} />
            WhatsApp
          </a>
        ) : contact.phone ? (
          <a href={telHref(contact.phone)} className={styles.barBtn} tabIndex={pastHero && !onContact ? 0 : -1}>
            <Phone aria-hidden="true" size={18} strokeWidth={1.6} />
            Call us
          </a>
        ) : (
          <Link to="/schedule" className={styles.barBtn} tabIndex={pastHero && !onContact ? 0 : -1}>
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
