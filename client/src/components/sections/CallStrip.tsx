import { Phone } from 'lucide-react';
import WhatsAppIcon from '../brand/WhatsAppIcon';
import { ButtonA, ButtonLink } from '../common/Button';
import { contact, hasWhatsApp, telHref, whatsAppHref } from '../../lib/contact';
import { enquiryPath } from '../../lib/routes';
import styles from './CallStrip.module.css';

type Props = { title?: string; text?: string };

/** Compact call-to-action band placed between sections: call, WhatsApp, or book. */
export default function CallStrip({
  title = 'Not sure which class is right for you?',
  text = 'Call or WhatsApp us. We will suggest the right class, timing and fee for you.',
}: Props) {
  const wa = whatsAppHref();
  return (
    <section className={styles.wrap} aria-label="Contact us">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={styles.title}>{title}</p>
          <p className={styles.text}>{text}</p>
        </div>
        <div className={styles.actions}>
          {contact.phone ? (
            <ButtonA href={telHref(contact.phone)} variant="light" icon={<Phone size={18} strokeWidth={1.8} />}>
              Call {contact.phone}
            </ButtonA>
          ) : null}
          {hasWhatsApp && wa ? (
            <ButtonA href={wa} variant="ghost-light" icon={<WhatsAppIcon size={18} />}>
              WhatsApp us
            </ButtonA>
          ) : (
            <ButtonLink to={enquiryPath({ intent: 'trial' })} variant="ghost-light">
              Book a class
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}
