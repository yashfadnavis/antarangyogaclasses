import { useMemo, useRef, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import RemoteImage from "../components/media/RemoteImage";
import { ButtonA, ButtonLink } from "../components/common/Button";
import FinalCta from "../components/sections/FinalCta";
import { useScrollReveal } from "../components/motion/useScrollReveal";
import { usePage, type CustomPage as Page, type PageBlock } from "../content";
import { enquiryPath } from "../lib/routes";
import { contact, hasWhatsApp, telHref, whatsAppHref } from "../lib/contact";
import { breadcrumbJsonLd, useSeo } from "../lib/seo";
import NotFound from "./NotFound";
import styles from "./CustomPage.module.css";

/** Any single-segment address that is not a built-in page: a page the studio built in the admin, or 404. */
export default function CustomPage() {
  const { pathname } = useLocation();
  const slug = pathname.match(/^\/([a-z0-9-]+)\/?$/)?.[1];
  const page = usePage(slug);
  if (!slug || page === null) return <NotFound />;
  if (page === undefined)
    return <div className={styles.loading} aria-busy="true" />;
  return <View key={page.slug} p={page} />;
}

function View({ p }: { p: Page }) {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const path = `/${p.slug}`;
  const jsonLd = useMemo(
    () => [
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: p.title, path },
      ]),
    ],
    [p.title, path],
  );
  useSeo({
    title: p.seoTitle || p.title,
    path,
    description: p.seoDescription,
    jsonLd,
    image: p.heroUrl ?? undefined,
  });
  const endsWithCta = p.blocks.at(-1)?.type === "cta";

  return (
    <div ref={scope}>
      <PageHeader
        title={[p.title]}
        intro={p.intro || undefined}
        crumbs={[{ to: path, label: p.navLabel || p.title }]}
        aside={
          p.heroUrl ? (
            <RemoteImage
              src={p.heroUrl}
              alt={p.heroAlt}
              ratio={4 / 5}
              priority
              sizes="(min-width: 1024px) 34vw, 90vw"
            />
          ) : undefined
        }
      />
      <div className={styles.blocks} data-end-cta={endsWithCta || undefined}>
        {p.blocks.map((b) => (
          <Block key={b.id} b={b} />
        ))}
      </div>
      {endsWithCta ? null : <FinalCta />}
    </div>
  );
}

function Block({ b }: { b: PageBlock }) {
  switch (b.type) {
    case "text":
      return (
        <section className="container" aria-label={b.heading || undefined}>
          <div className={styles.text}>
            {b.heading ? (
              <h2 className={`t-h3 ${styles.heading}`}>{b.heading}</h2>
            ) : null}
            {b.bodyHtml ? (
              <div
                className="rich-text prose"
                dangerouslySetInnerHTML={{ __html: b.bodyHtml }}
              />
            ) : null}
          </div>
        </section>
      );
    case "image":
      return (
        <div className="container">
          <figure className={styles.image} data-reveal="image">
            <RemoteImage
              src={b.url}
              alt={b.alt}
              ratio={16 / 9}
              sizes="(min-width: 1200px) 1100px, 94vw"
            />
            {b.caption ? (
              <figcaption className={styles.caption}>{b.caption}</figcaption>
            ) : null}
          </figure>
        </div>
      );
    case "imageText":
      return (
        <section
          className={`container ${styles.split}`}
          data-side={b.imageSide}
        >
          <div className={styles.splitMedia} data-reveal="image">
            <RemoteImage
              src={b.url}
              alt={b.alt}
              ratio={4 / 5}
              sizes="(min-width: 1024px) 40vw, 92vw"
            />
          </div>
          <div className={styles.splitCopy}>
            {b.heading ? (
              <h2 className={`t-h3 ${styles.heading}`}>{b.heading}</h2>
            ) : null}
            {b.bodyHtml ? (
              <div
                className="rich-text prose"
                dangerouslySetInnerHTML={{ __html: b.bodyHtml }}
              />
            ) : null}
          </div>
        </section>
      );
    case "cta":
      return <CtaBlock b={b} />;
    case "faq":
      return (
        <section className="container">
          <div className={styles.faq}>
            {b.heading ? (
              <h2 className={`t-h3 ${styles.heading}`}>{b.heading}</h2>
            ) : null}
            <div className={styles.faqList}>
              {b.items.map((f, i) => (
                <details key={i} className={styles.faqItem}>
                  <summary className={styles.q}>
                    <span>{f.q}</span>
                    <span className={styles.icon} aria-hidden="true" />
                  </summary>
                  <p className={styles.a}>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      );
    case "gallery":
      return (
        <section className={`container ${styles.gallery}`}>
          {b.heading ? (
            <h2 className={`t-h3 ${styles.heading}`}>{b.heading}</h2>
          ) : null}
          <ul role="list" className={styles.grid}>
            {b.images.map((img, i) => (
              <li key={`${img.url}-${i}`} data-reveal="image">
                <RemoteImage
                  src={img.url}
                  alt={img.alt}
                  ratio={1}
                  sizes="(min-width: 1024px) 30vw, 46vw"
                />
              </li>
            ))}
          </ul>
        </section>
      );
    default:
      return null;
  }
}

function CtaBlock({ b }: { b: Extract<PageBlock, { type: "cta" }> }) {
  const wa = hasWhatsApp ? whatsAppHref() : null;
  let button: ReactNode = null;
  if (b.action === "book")
    button = (
      <ButtonLink to={enquiryPath({ intent: "trial" })}>
        {b.label || "Book a class"}
      </ButtonLink>
    );
  else if (b.action === "call" && contact.phone)
    button = (
      <ButtonA href={telHref(contact.phone)}>
        {b.label || `Call ${contact.phone}`}
      </ButtonA>
    );
  else if (b.action === "whatsapp" && wa)
    button = <ButtonA href={wa}>{b.label || "Message us on WhatsApp"}</ButtonA>;
  else if (b.action === "link" && b.href)
    button = b.href.startsWith("/") ? (
      <ButtonLink to={b.href}>{b.label || "Find out more"}</ButtonLink>
    ) : (
      <ButtonA href={b.href}>{b.label || "Find out more"}</ButtonA>
    );
  return (
    <section className={`surface-deep ${styles.cta}`} data-surface="dark">
      <div className={`container ${styles.ctaInner}`}>
        <h2 className={`t-h2 ${styles.ctaTitle}`}>{b.heading}</h2>
        {b.text ? <p className={styles.ctaText}>{b.text}</p> : null}
        {button}
      </div>
    </section>
  );
}
