import { Link } from 'react-router-dom';
import Logo from '../brand/Logo';
import SpiralLine from '../brand/SpiralLine';
import { business, factValue, usePrograms } from '../../content';
import { NAV, SECONDARY_NAV } from '../../lib/routes';
import { contact, hasWhatsApp, telHref, whatsAppHref } from '../../lib/contact';
import styles from './Footer.module.css';

export default function Footer() {
  const programs = (usePrograms() ?? []).slice(0, 5);
  const address = factValue(business.address);
  const socials = [
    ['Instagram', factValue(business.instagram)],
    ['Facebook', factValue(business.facebook)],
    ['YouTube', factValue(business.youtube)],
  ].filter((s): s is [string, string] => Boolean(s[1]));
  const wa = whatsAppHref();
  const year = new Date().getFullYear();

  return (
    <footer className={`surface-deep ${styles.footer}`} data-surface="dark">
      <SpiralLine className={styles.spiral} turns={4} rotate={-30} />
      <div className={`container ${styles.grid}`}>
        <div className={styles.brandCol}>
          <Link to="/" className={styles.logoLink} aria-label="Antarang Yoga Classes, home">
            <Logo variant="full" className={styles.logo} />
          </Link>
          <p className={styles.blurb}>
            Yoga for every stage of practice, in the studio and online. Live classes, one-to-one guidance and recorded sessions, taught with
            care.
          </p>
        </div>

        <nav aria-label="Footer" className={styles.col}>
          <h2 className={styles.heading}>Explore</h2>
          <ul role="list">
            {[...NAV, ...SECONDARY_NAV].map((n) => (
              <li key={n.to}>
                <Link to={n.to}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.col}>
          <h2 className={styles.heading}>Programs</h2>
          {programs.length ? (
            <ul role="list">
              {programs.map((p) => (
                <li key={p.slug}>
                  <Link to={`/programs/${p.slug}`}>{p.name}</Link>
                </li>
              ))}
              <li>
                <Link to="/programs">All programs</Link>
              </li>
            </ul>
          ) : (
            <p className={styles.muted}>
              Our program list is being finalised. <Link to="/contact">Ask us what’s running</Link>.
            </p>
          )}
        </div>

        <div className={styles.col}>
          <h2 className={styles.heading}>Visit or write</h2>
          <address className={styles.address}>
            {address ? (
              <p>
                {address.line1}
                {address.line2 ? <><br />{address.line2}</> : null}
                <br />
                {address.city}, {address.region} {address.postalCode}
              </p>
            ) : (
              <p className={styles.muted}>Studio address to be announced.</p>
            )}
            {contact.phone ? (
              <p>
                <a href={telHref(contact.phone)}>{contact.phone}</a>
              </p>
            ) : null}
            {contact.email ? (
              <p>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            ) : null}
            {hasWhatsApp && wa ? (
              <p>
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  WhatsApp<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </p>
            ) : null}
            <p>
              <Link to="/contact">Send an enquiry</Link>
            </p>
          </address>
          {socials.length ? (
            <ul role="list" className={styles.socials}>
              {socials.map(([label, href]) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className={`container ${styles.legal}`}>
        <p suppressHydrationWarning>© {year} Antarang Yoga Classes</p>
        <ul role="list">
          <li>
            <Link to="/privacy">Privacy policy</Link>
          </li>
          <li>
            <Link to="/terms">Terms and conditions</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
