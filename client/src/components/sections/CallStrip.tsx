import { Phone } from 'lucide-react';
import WhatsAppIcon from '../brand/WhatsAppIcon';
import { ButtonA, ButtonLink } from '../common/Button';
import { contact, hasWhatsApp, telHref, whatsAppHref } from '../../lib/contact';
import { enquiryPath } from '../../lib/routes';
import styles from './CallStrip.module.css';

type Props = { title?: string; text?: string; channel?: 'call' | 'whatsapp' };

/**
 * Compact call-to-action band placed between sections. Each strip offers ONE contact channel
 * (owner's rule, 2026-12-14): neighbouring sections alternate between a call and WhatsApp.
 */
export default function CallStrip({ title = 'Not sure which class is right for you?', text, channel = 'call' }: Props) {
  const wa = whatsAppHref();
  const useWa = channel === 'whatsapp' && hasWhatsApp && !!wa;
  const body =
    text ??
    (useWa
      ? 'Send us a WhatsApp message. We will suggest the right class, timing and fee for you.'
      : 'Give us a call. We will suggest the right class, timing and fee for you.');
  return (
    <section className={styles.wrap} aria-label="Contact us">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={styles.title}>{title}</p>
          <p className={styles.text}>{body}</p>
        </div>
        <div className={styles.actions}>
          {useWa ? (
            <ButtonA href={wa!} icon={<WhatsAppIcon size={18} />}>
              WhatsApp us
            </ButtonA>
          ) : contact.phone ? (
            <ButtonA href={telHref(contact.phone)} icon={<Phone size={18} strokeWidth={1.8} />}>
              Call {contact.phone}
            </ButtonA>
          ) : null}
          <ButtonLink to={enquiryPath({ intent: 'trial' })} variant="ghost-light">
            Book a class
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
