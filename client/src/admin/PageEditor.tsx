import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { api, ApiError } from './api';
import MarkdownEditor from './MarkdownEditor';
import { Field, ImageField, SeoPanel } from './fields';
import type { PageBlock } from '../content/types';
import styles from './admin.module.css';

type Page = {
  title: string;
  slug: string;
  intro: string;
  heroUrl: string | null;
  heroAlt: string;
  blocks: PageBlock[];
  showIn: 'none' | 'menu' | 'footer';
  navLabel: string;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  status: 'draft' | 'published';
};

const EMPTY: Page = { title: '', slug: '', intro: '', heroUrl: null, heroAlt: '', blocks: [], showIn: 'none', navLabel: '', sortOrder: 0, seoTitle: '', seoDescription: '', status: 'draft' };
const toSlug = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const uid = () => Math.random().toString(36).slice(2, 10);

const KINDS: { type: PageBlock['type']; label: string; hint: string }[] = [
  { type: 'text', label: 'Text', hint: 'A heading and paragraphs' },
  { type: 'imageText', label: 'Photo + text', hint: 'A photo beside some text' },
  { type: 'image', label: 'Photo', hint: 'One wide photo' },
  { type: 'gallery', label: 'Photo gallery', hint: 'A grid of photos' },
  { type: 'faq', label: 'Questions & answers', hint: 'Expandable FAQs' },
  { type: 'cta', label: 'Call to action', hint: 'A band with a button' },
];
const LABEL = Object.fromEntries(KINDS.map((k) => [k.type, k.label])) as Record<PageBlock['type'], string>;

function newBlock(type: PageBlock['type']): PageBlock {
  const id = uid();
  switch (type) {
    case 'text': return { id, type, heading: '', bodyMd: '' };
    case 'image': return { id, type, url: '', alt: '', caption: '' };
    case 'imageText': return { id, type, heading: '', bodyMd: '', url: '', alt: '', imageSide: 'left' };
    case 'cta': return { id, type, heading: '', text: '', action: 'book', label: '', href: '' };
    case 'faq': return { id, type, heading: '', items: [{ q: '', a: '' }] };
    case 'gallery': return { id, type, heading: '', images: [] };
  }
}

export default function PageEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const [p, setP] = useState<Page | null>(isNew ? EMPTY : null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api<{ page: Page & { publishStatus: Page['status']; seoDescriptionCustom: string; navLabelCustom: string; seoTitle: string | null } }>(`/api/admin/pages?id=${id}`)
      .then(({ page: g }) =>
        setP({ ...EMPTY, ...g, status: g.publishStatus, seoTitle: g.seoTitle ?? '', seoDescription: g.seoDescriptionCustom, navLabel: g.navLabelCustom, heroAlt: g.heroAlt ?? '' }),
      )
      .catch((e: Error) => setMessage({ kind: 'error', text: e.message }));
  }, [id, isNew]);

  if (!p) return <div className={styles.page} aria-busy="true">{message ? <p className={styles.formError}>{message.text}</p> : null}</div>;

  const set = <K extends keyof Page>(k: K, v: Page[K]) =>
    setP((cur) => {
      const next = { ...cur!, [k]: v };
      if (k === 'title' && !slugTouched) next.slug = toSlug(String(v));
      return next;
    });
  const setBlock = (i: number, b: PageBlock) => set('blocks', p.blocks.map((x, j) => (j === i ? b : x)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...p.blocks];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    set('blocks', next);
  };
  const removeBlock = (i: number) => {
    if (window.confirm(`Remove this ${LABEL[p.blocks[i].type].toLowerCase()} block?`)) set('blocks', p.blocks.filter((_, j) => j !== i));
  };

  async function save(status: Page['status'], e?: FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const body = { ...p!, status, slug: p!.slug || undefined };
      const r = isNew
        ? await api<{ id: string; slug: string }>('/api/admin/pages', { method: 'POST', json: body })
        : await api<{ id: string; slug: string }>(`/api/admin/pages?id=${id}`, { method: 'PUT', json: body });
      setP((cur) => ({ ...cur!, status, slug: r.slug }));
      setMessage({ kind: 'ok', text: status === 'published' ? `Published at /${r.slug}. It is live on the website and in the sitemap (within a minute).` : 'Saved as draft. It is not visible on the website.' });
      if (isNew) navigate(`/admin/pages/${r.id}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.errors);
        setMessage({ kind: 'error', text: err.message });
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm('Delete this page permanently? Its address will stop working.')) return;
    await api(`/api/admin/pages?id=${id}`, { method: 'DELETE' });
    navigate('/admin/pages');
  }

  const live = p.status === 'published';

  return (
    <form className={styles.page} onSubmit={(e) => save(p.status, e)} noValidate>
      <header className={styles.pageHead}>
        <div>
          <Link to="/admin/pages" className={styles.back}><ArrowLeft aria-hidden="true" /> Pages</Link>
          <h1 className={styles.h1}>{isNew ? 'New page' : p.title || 'Untitled'}</h1>
        </div>
        <div className={styles.headActions}>
          {live && !isNew ? (
            <a href={`/${p.slug}`} target="_blank" rel="noopener" className={styles.ghostBtn}>
              <ExternalLink aria-hidden="true" /> View live<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ) : null}
          <span className={styles.badge} data-status={p.status}>{live ? 'Published' : 'Draft'}</span>
        </div>
      </header>

      {message ? <p className={message.kind === 'ok' ? styles.formOk : styles.formError} role={message.kind === 'ok' ? 'status' : 'alert'}>{message.text}</p> : null}

      <div className={styles.editorGrid}>
        <div className={styles.editorMain}>
          <Field label="Page title" error={errors.title} required>
            <input value={p.title} maxLength={120} onChange={(e) => set('title', e.target.value)} />
          </Field>
          <Field label="Page address" hint="Lowercase words joined by hyphens. Changing it after publishing breaks old links." error={errors.slug} prefix="/">
            <input value={p.slug} onChange={(e) => { setSlugTouched(true); set('slug', toSlug(e.target.value)); }} />
          </Field>
          <Field label="Introduction (optional)" hint="One or two sentences shown under the title." error={errors.intro} count={{ value: p.intro.length, max: 300 }}>
            <textarea rows={2} maxLength={400} value={p.intro} onChange={(e) => set('intro', e.target.value)} />
          </Field>

          <h2 className={styles.h2}>Page content</h2>
          {!p.blocks.length ? <p className={styles.muted}>Add blocks below to build the page. You can reorder them at any time.</p> : null}
          <ol role="list" className={styles.blocks}>
            {p.blocks.map((b, i) => (
              <li key={b.id} className={styles.block} data-invalid={Boolean(errors[`blocks.${i}`]) || undefined}>
                <div className={styles.blockHead}>
                  <span className={styles.blockType}>{i + 1}. {LABEL[b.type]}</span>
                  <div className={styles.blockTools}>
                    <button type="button" className={styles.tool} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move block ${i + 1} up`}><ArrowUp /></button>
                    <button type="button" className={styles.tool} onClick={() => move(i, 1)} disabled={i === p.blocks.length - 1} aria-label={`Move block ${i + 1} down`}><ArrowDown /></button>
                    <button type="button" className={styles.tool} onClick={() => removeBlock(i)} aria-label={`Remove block ${i + 1}`}><Trash2 /></button>
                  </div>
                </div>
                {errors[`blocks.${i}`] ? <small className={styles.error} role="alert">{errors[`blocks.${i}`]}</small> : null}
                <BlockFields b={b} onChange={(nb) => setBlock(i, nb)} />
              </li>
            ))}
          </ol>
          <fieldset className={styles.fieldset}>
            <legend>Add a block</legend>
            <div className={styles.addBlocks}>
              {KINDS.map((k) => (
                <button key={k.type} type="button" className={styles.addBlock} onClick={() => set('blocks', [...p.blocks, newBlock(k.type)])}>
                  <Plus aria-hidden="true" />
                  <span><strong>{k.label}</strong><small>{k.hint}</small></span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className={styles.editorSide}>
          <section className={styles.panel} aria-labelledby="publish-title">
            <h2 id="publish-title" className={styles.h2}>Publish</h2>
            <div className={styles.publishActions}>
              <button type="button" className={styles.primaryBtn} disabled={busy} onClick={() => save('published')}>{busy ? 'Saving…' : live ? 'Update' : 'Publish'}</button>
              <button type="button" className={styles.ghostBtn} disabled={busy} onClick={() => save('draft')}>{live ? 'Unpublish (make draft)' : 'Save draft'}</button>
            </div>
            {!isNew ? <button type="button" className={styles.dangerLink} onClick={remove}>Delete page</button> : null}
          </section>
          <section className={styles.panel} aria-labelledby="nav-title">
            <h2 id="nav-title" className={styles.h2}>Where it appears</h2>
            <Field label="Show a link in" hint="The main menu has limited room: keep menu pages to one or two." error={errors.showIn}>
              <select value={p.showIn} onChange={(e) => set('showIn', e.target.value as Page['showIn'])}>
                <option value="none">Nowhere (share the link yourself)</option>
                <option value="footer">The footer</option>
                <option value="menu">The main menu and the footer</option>
              </select>
            </Field>
            {p.showIn !== 'none' ? (
              <>
                <Field label="Link text (optional)" hint="Short, 1–3 words. Leave empty to use the title." error={errors.navLabel} count={{ value: p.navLabel.length, max: 24 }}>
                  <input value={p.navLabel} maxLength={30} onChange={(e) => set('navLabel', e.target.value)} />
                </Field>
                <Field label="Order" hint="Lower numbers appear first." error={errors.sortOrder}>
                  <input type="number" min={0} max={999} value={p.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value) || 0)} />
                </Field>
              </>
            ) : null}
          </section>
          <section className={styles.panel} aria-labelledby="img-title">
            <h2 id="img-title" className={styles.h2}>Top photo (optional)</h2>
            <ImageField label="Shown beside the title" url={p.heroUrl} alt={p.heroAlt} onChange={(url, alt) => { set('heroUrl', url); set('heroAlt', alt); }} error={errors.heroUrl} />
          </section>
          <SeoPanel
            path={`/${p.slug || 'page'}`}
            title={p.seoTitle}
            description={p.seoDescription}
            fallbackTitle={p.title || 'Page title'}
            fallbackDescription={p.intro}
            onTitle={(v) => set('seoTitle', v)}
            onDescription={(v) => set('seoDescription', v)}
            errors={errors}
          />
        </aside>
      </div>
    </form>
  );
}

function BlockFields({ b, onChange }: { b: PageBlock; onChange: (b: PageBlock) => void }) {
  switch (b.type) {
    case 'text':
      return (
        <>
          <Field label="Heading (optional)"><input value={b.heading} maxLength={160} onChange={(e) => onChange({ ...b, heading: e.target.value })} /></Field>
          <MarkdownEditor id={`blk-${b.id}`} label="Text" rows={8} value={b.bodyMd} onChange={(v) => onChange({ ...b, bodyMd: v })} />
        </>
      );
    case 'image':
      return (
        <>
          <ImageField label="Photo" url={b.url || null} alt={b.alt} onChange={(url, alt) => onChange({ ...b, url: url ?? '', alt })} />
          <Field label="Caption (optional)"><input value={b.caption} maxLength={250} onChange={(e) => onChange({ ...b, caption: e.target.value })} /></Field>
        </>
      );
    case 'imageText':
      return (
        <>
          <ImageField label="Photo" url={b.url || null} alt={b.alt} onChange={(url, alt) => onChange({ ...b, url: url ?? '', alt })} />
          <Field label="Photo position">
            <select value={b.imageSide} onChange={(e) => onChange({ ...b, imageSide: e.target.value as 'left' | 'right' })}>
              <option value="left">Photo on the left</option>
              <option value="right">Photo on the right</option>
            </select>
          </Field>
          <Field label="Heading (optional)"><input value={b.heading} maxLength={160} onChange={(e) => onChange({ ...b, heading: e.target.value })} /></Field>
          <MarkdownEditor id={`blk-${b.id}`} label="Text" rows={6} value={b.bodyMd} onChange={(v) => onChange({ ...b, bodyMd: v })} />
        </>
      );
    case 'cta':
      return (
        <>
          <Field label="Heading" required><input value={b.heading} maxLength={160} onChange={(e) => onChange({ ...b, heading: e.target.value })} /></Field>
          <Field label="Text (optional)"><textarea rows={2} maxLength={400} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} /></Field>
          <div className={styles.row2}>
            <Field label="Button">
              <select value={b.action} onChange={(e) => onChange({ ...b, action: e.target.value as typeof b.action })}>
                <option value="book">Book a class (enquiry form)</option>
                <option value="call">Call the studio</option>
                <option value="whatsapp">Message on WhatsApp</option>
                <option value="link">Go to another page</option>
              </select>
            </Field>
            <Field label="Button text (optional)"><input value={b.label} maxLength={60} onChange={(e) => onChange({ ...b, label: e.target.value })} /></Field>
          </div>
          {b.action === 'link' ? (
            <Field label="Link to" hint="A page on this site like /contact, or a full https:// address.">
              <input value={b.href} maxLength={500} onChange={(e) => onChange({ ...b, href: e.target.value })} />
            </Field>
          ) : null}
        </>
      );
    case 'faq':
      return (
        <>
          <Field label="Heading (optional)"><input value={b.heading} maxLength={160} onChange={(e) => onChange({ ...b, heading: e.target.value })} /></Field>
          {b.items.map((it, j) => (
            <div key={j} className={styles.faqPair}>
              <Field label={`Question ${j + 1}`}><input value={it.q} maxLength={300} onChange={(e) => onChange({ ...b, items: b.items.map((x, k) => (k === j ? { ...x, q: e.target.value } : x)) })} /></Field>
              <Field label="Answer"><textarea rows={3} maxLength={2000} value={it.a} onChange={(e) => onChange({ ...b, items: b.items.map((x, k) => (k === j ? { ...x, a: e.target.value } : x)) })} /></Field>
              {b.items.length > 1 ? (
                <button type="button" className={styles.dangerLink} onClick={() => onChange({ ...b, items: b.items.filter((_, k) => k !== j) })}>Remove question {j + 1}</button>
              ) : null}
            </div>
          ))}
          <button type="button" className={styles.ghostBtn} onClick={() => onChange({ ...b, items: [...b.items, { q: '', a: '' }] })}><Plus aria-hidden="true" /> Add a question</button>
        </>
      );
    case 'gallery':
      return (
        <>
          <Field label="Heading (optional)"><input value={b.heading} maxLength={160} onChange={(e) => onChange({ ...b, heading: e.target.value })} /></Field>
          {b.images.map((img, j) => (
            <div key={`${img.url}-${j}`} className={styles.faqPair}>
              <ImageField
                label={`Photo ${j + 1}`}
                url={img.url}
                alt={img.alt}
                onChange={(url, alt) => onChange({ ...b, images: url ? b.images.map((x, k) => (k === j ? { url, alt } : x)) : b.images.filter((_, k) => k !== j) })}
              />
            </div>
          ))}
          <ImageField label={b.images.length ? 'Add another photo' : 'Add a photo'} url={null} alt="" onChange={(url) => url && onChange({ ...b, images: [...b.images, { url, alt: '' }] })} />
        </>
      );
  }
}
