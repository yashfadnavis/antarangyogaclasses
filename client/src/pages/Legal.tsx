import PageHeader from '../components/common/PageHeader';
import { contact } from '../lib/contact';
import { useSeo } from '../lib/seo';
import styles from './Legal.module.css';

/**
 * TEMPLATE LEGAL TEXT FOR OWNER REVIEW.
 * Written to describe what this website actually does. It is not legal advice;
 * the owner should have it reviewed (e.g. against India's DPDP Act 2023) before launch.
 */
export default function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const privacy = kind === 'privacy';
  useSeo({
    title: privacy ? 'Privacy policy' : 'Terms and conditions',
    path: privacy ? '/privacy' : '/terms',
    description: privacy ? 'How Antarang Yoga Classes collects and uses personal information.' : 'Terms for using the Antarang Yoga Classes website and classes.',
  });
  const reach = contact.email ? `by email at ${contact.email}` : 'using the contact form on this website';

  return (
    <div>
      <PageHeader title={[privacy ? 'Privacy policy' : 'Terms and conditions']} crumbs={[{ to: privacy ? '/privacy' : '/terms', label: privacy ? 'Privacy' : 'Terms' }]} />
      <section className="section surface-ivory" style={{ paddingTop: 0 }}>
        <div className={`container ${styles.body}`}>
          <p className={styles.draft} role="note">
            Draft for review. This text describes how the website works today and will be finalised by Antarang before launch.
          </p>
          {privacy ? (
            <div className="prose">
              <h2 className="t-h3">What we collect</h2>
              <p>
                When you send an enquiry we collect the details you enter: your name, phone number, optional email address, how you would
                like to practise, the program and time you are interested in, and any message. We also store a one-way hashed version of
                your IP address to help prevent spam; we do not store the address itself.
              </p>
              <h2 className="t-h3">How we use it</h2>
              <p>
                Only to reply to your enquiry, arrange your classes and keep a record of our conversation with you. We do not sell your
                information or use it for advertising.
              </p>
              <h2 className="t-h3">WhatsApp and other links</h2>
              <p>
                If you choose to contact us on WhatsApp, your message is handled by WhatsApp under its own privacy policy. Links to maps or
                social media take you to those services.
              </p>
              <h2 className="t-h3">Cookies</h2>
              <p>This website does not use advertising or tracking cookies.</p>
              <h2 className="t-h3">How long we keep it</h2>
              <p>We keep enquiries for as long as needed to respond and to run your classes, and delete them when they are no longer needed.</p>
              <h2 className="t-h3">Your choices</h2>
              <p>You can ask us to show, correct or delete the information we hold about you at any time, {reach}.</p>
            </div>
          ) : (
            <div className="prose">
              <h2 className="t-h3">About this website</h2>
              <p>
                This website gives information about Antarang Yoga Classes and lets you send an enquiry. Sending an enquiry does not book a
                place; a place is confirmed only when we reply.
              </p>
              <h2 className="t-h3">Your health</h2>
              <p>
                Yoga involves physical activity. Please consult a doctor before starting if you have any medical condition, injury or are
                pregnant, and tell your teacher before class. Practise within your own limits. Information on this website is general and is
                not medical advice.
              </p>
              <h2 className="t-h3">Classes, prices and policies</h2>
              <p>
                Class times, prices, packages and cancellation terms are those published on the Schedule & Pricing page or confirmed to you
                in writing when you register.
              </p>
              <h2 className="t-h3">Online classes</h2>
              <p>
                For online classes, please practise in a safe, clear space. Joining links and recordings are for your personal use only and
                must not be shared.
              </p>
              <h2 className="t-h3">Content</h2>
              <p>The Antarang name, logo and website content belong to Antarang Yoga Classes and may not be reused without permission.</p>
              <h2 className="t-h3">Questions</h2>
              <p>Contact us {reach}.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
