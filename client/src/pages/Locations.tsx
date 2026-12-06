import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { House, MapPin, MonitorPlay, Phone } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import NapAddressLines from '../components/common/NapAddress';
import WhatsAppIcon from '../components/brand/WhatsAppIcon';
import { ButtonA, ButtonLink } from '../components/common/Button';
import CallStrip from '../components/sections/CallStrip';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { business, factValue } from '../content';
import { hasWhatsApp, whatsAppHref } from '../lib/contact';
import { NAP } from '../lib/nap';
import { enquiryPath } from '../lib/routes';
import { useSeo } from '../lib/seo';
import styles from './Locations.module.css';

const WAYS = [
  {
    icon: MapPin,
    title: 'At our studio in Gautam Nagar',
    text: 'Group classes for every age group, including weight loss yoga for women.',
    to: enquiryPath({ format: 'studio', intent: 'trial' }),
    cta: 'Book a studio class',
  },
  {
    icon: House,
    title: 'At your home in Bhopal',
    text: 'A personal yoga trainer who plans every session around your goals and schedule.',
    to: '/services#personal-yoga-trainer-at-home',
    cta: 'About home sessions',
  },
  {
    icon: MonitorPlay,
    title: 'Online, from anywhere',
    text: 'Live group classes, live one-to-one sessions, or recorded classes at your own pace.',
    to: '/online',
    cta: 'See online classes',
  },
];

export default function Locations() {
  useSeo({
    title: 'Yoga Classes in Gautam Nagar, Bhopal',
    path: '/locations',
    description: `Find ${NAP.name} at ${NAP.address}. Call ${NAP.phone ?? ''}. Studio classes, personal yoga trainer at home and online classes in Bhopal.`,
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  const mapLink = factValue(business.mapLink);
  const mapEmbed = factValue(business.mapEmbedUrl);
  const wa = whatsAppHref({ format: 'studio' });

  return (
    <div ref={scope}>
      <PageHeader
        title={['Yoga Classes in', 'Gautam Nagar, Bhopal']}
        crumbs={[{ to: '/locations', label: 'Locations' }]}
        intro="Visit our studio, invite a personal trainer to your home, or join online. Here is where to find us."
      />

      <section className="section surface-ivory" style={{ paddingTop: 0 }} aria-labelledby="find-us">
        <div className={`container ${styles.grid}`}>
          <div className={styles.card}>
            <h2 id="find-us" className={styles.h2}>
              Find us
            </h2>
            <address className={styles.nap}>
              <NapAddressLines withName />
            </address>
            {NAP.phone && NAP.phoneHref ? (
              <p>
                <a className={styles.phone} href={NAP.phoneHref}>
                  <Phone aria-hidden="true" size={18} strokeWidth={1.8} />
                  {NAP.phone}
                </a>
              </p>
            ) : null}
            <div className={styles.actions}>
              {mapLink ? (
                <ButtonA href={mapLink} icon={<MapPin size={18} strokeWidth={1.8} />}>
                  Get directions
                </ButtonA>
              ) : null}
              {hasWhatsApp && wa ? (
                <ButtonA href={wa} variant="secondary" icon={<WhatsAppIcon size={18} />}>
                  WhatsApp us
                </ButtonA>
              ) : null}
            </div>
          </div>
          {mapEmbed ? (
            <iframe
              className={styles.map}
              src={mapEmbed}
              title={`Map showing ${NAP.name}, ${NAP.address}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : null}
        </div>
      </section>

      <section className="section surface-sand grain" aria-labelledby="ways">
        <div className="container">
          <h2 id="ways" className={`t-h2 ${styles.waysTitle}`}>
            Three ways to practise with us
          </h2>
          <ul role="list" className={styles.ways}>
            {WAYS.map((w) => (
              <li key={w.title} className={styles.way} data-reveal="fade">
                <w.icon aria-hidden="true" size={28} strokeWidth={1.4} className={styles.wayIcon} />
                <h3 className={styles.wayTitle}>{w.title}</h3>
                <p className={styles.wayText}>{w.text}</p>
                <Link to={w.to} className={styles.wayLink}>
                  {w.cta}
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.waysCta}>
            <ButtonLink to={enquiryPath({ intent: 'trial' })} size="lg">
              Book your yoga class
            </ButtonLink>
          </div>
        </div>
      </section>

      <CallStrip />
      <FinalCta title={['See you', 'in Gautam Nagar.']} />
    </div>
  );
}
