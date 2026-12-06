import { useRef } from 'react';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import WhatsAppIcon from '../components/brand/WhatsAppIcon';
import PageHeader from '../components/common/PageHeader';
import EnquiryForm from '../components/forms/EnquiryForm';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { business, factValue } from '../content';
import { contact, hasWhatsApp, telHref, whatsAppHref } from '../lib/contact';
import { useSeo } from '../lib/seo';
import styles from './Contact.module.css';

export default function Contact() {
  useSeo({
    title: 'Contact and book',
    path: '/contact',
    description: 'Book a trial yoga class or ask a question. Contact Antarang Yoga Classes for studio and online classes.',
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  const address = factValue(business.address);
  const hours = factValue(business.openingHours);
  const mapEmbed = factValue(business.mapEmbedUrl);
  const mapLink = factValue(business.mapLink);
  const directions = factValue(business.directions);
  const wa = whatsAppHref();
  const anyDirect = hasWhatsApp || contact.phone || contact.email;

  return (
    <div ref={scope}>
      <PageHeader
        title={['Begin with', 'a conversation.']}
        crumbs={[{ to: '/contact', label: 'Contact' }]}
        intro="Tell us a little about yourself and how you would like to practise. We will reply to confirm a class and answer any questions."
      />

      <section id="enquire" className={`section surface-ivory ${styles.section}`} aria-labelledby="form-title">
        <div className={`container ${styles.grid}`}>
          <div className={styles.formCol}>
            <h2 id="form-title" className={styles.h2}>
              Send a request
            </h2>
            <EnquiryForm />
          </div>

          <aside className={styles.side} aria-label="Other ways to reach us">
            <h2 className={styles.h2Small}>{anyDirect ? 'Prefer to talk?' : 'Other details'}</h2>
            <ul role="list" className={styles.channels}>
              {hasWhatsApp && wa ? (
                <li>
                  <WhatsAppIcon />
                  <div>
                    <p className={styles.k}>WhatsApp</p>
                    <a href={wa} target="_blank" rel="noopener noreferrer">
                      Message us<span className="visually-hidden"> on WhatsApp (opens in a new tab)</span>
                    </a>
                  </div>
                </li>
              ) : null}
              {contact.phone ? (
                <li>
                  <Phone aria-hidden="true" />
                  <div>
                    <p className={styles.k}>Phone</p>
                    <a href={telHref(contact.phone)}>{contact.phone}</a>
                  </div>
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <Mail aria-hidden="true" />
                  <div>
                    <p className={styles.k}>Email</p>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </div>
                </li>
              ) : null}
              <li>
                <MapPin aria-hidden="true" />
                <div>
                  <p className={styles.k}>Studio</p>
                  {address ? (
                    <address className={styles.addr}>
                      {address.line1}
                      {address.line2 ? <><br />{address.line2}</> : null}
                      <br />
                      {address.city}, {address.region} {address.postalCode}
                    </address>
                  ) : (
                    <p className={styles.muted}>Address to be announced. We will share it when we confirm your class.</p>
                  )}
                  {directions ? <p className={styles.muted}>{directions}</p> : null}
                  {mapLink ? (
                    <a href={mapLink} target="_blank" rel="noopener noreferrer">
                      Get directions<span className="visually-hidden"> (opens in a new tab)</span>
                    </a>
                  ) : null}
                </div>
              </li>
              {hours?.length ? (
                <li>
                  <Clock aria-hidden="true" />
                  <div>
                    <p className={styles.k}>Opening hours</p>
                    {hours.map((h) => (
                      <p key={h}>{h}</p>
                    ))}
                  </div>
                </li>
              ) : null}
            </ul>
            {!anyDirect ? (
              <p className={styles.note}>Phone, WhatsApp and email details will be added here shortly. The form is the quickest way to reach us now.</p>
            ) : null}
            {mapEmbed ? (
              <iframe className={styles.map} src={mapEmbed} title="Map showing the Antarang studio" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            ) : null}
            <p className={styles.online}>
              Practising online? Live classes and recorded sessions are open to you wherever you are.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
