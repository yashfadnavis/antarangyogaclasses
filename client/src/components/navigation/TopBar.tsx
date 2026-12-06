import { MapPin, Phone } from 'lucide-react';
import WhatsAppIcon from '../brand/WhatsAppIcon';
import { business, factValue } from '../../content/business';
import { contact, hasWhatsApp, telHref, whatsAppHref } from '../../lib/contact';
import { NAP } from '../../lib/nap';
import styles from './TopBar.module.css';

/** Thin contact strip pinned to the very top of every page, even while scrolling. */
export default function TopBar() {
  const address = factValue(business.address);
  const mapLink = factValue(business.mapLink);
  const wa = whatsAppHref();
  if (!contact.phone && !address) return null;

  return (
    <div className={styles.bar}>
      <div className={`container ${styles.inner}`}>
        {address ? (
          <a className={styles.address} href={mapLink} target="_blank" rel="noopener noreferrer">
            <MapPin aria-hidden="true" size={15} strokeWidth={1.8} />
            <span className={styles.addressText}>{NAP.address}</span>
            <span className="visually-hidden"> (opens Google Maps in a new tab)</span>
          </a>
        ) : null}
        <div className={styles.contacts}>
          {contact.phone ? (
            <a className={styles.phone} href={telHref(contact.phone)}>
              <Phone aria-hidden="true" size={15} strokeWidth={1.8} />
              <span className="visually-hidden">Call us: </span>
              {contact.phone}
            </a>
          ) : null}
          {hasWhatsApp && wa ? (
            <a className={styles.wa} href={wa} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={15} />
              <span className={styles.waLabel}>WhatsApp</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
