import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { api, ApiError } from './api';
import MarkdownEditor from './MarkdownEditor';
import { Field, ImageField, LinesField, RequiredMark, SeoPanel } from './fields';
import styles from './admin.module.css';

type Program = {
  name: string;
  slug: string;
  summary: string;
  bodyMd: string;
  levels: string[];
  durationMin: number | '';
  formats: string[];
  onlineFormats: string[];
  approach: string;
  benefits: string[];
  suitableFor: string[];
  imageUrl: string | null;
  imageAlt: string;
  seoTitle: string;
  seoDescription: string;
  status: 'draft' | 'published';
  sortOrder: number;
};

const EMPTY: Program = {
  name: '', slug: '', summary: '', bodyMd: '', levels: [], durationMin: '', formats: [], onlineFormats: [], approach: '',
  benefits: [], suitableFor: [], imageUrl: null, imageAlt: '', seoTitle: '', seoDescription: '', status: 'draft', sortOrder: 0,
};
const LEVELS = [['beginner', 'Beginner'], ['returning', 'Returning'], ['intermediate', 'Intermediate'], ['experienced', 'Experienced']] as const;
const FORMATS = [['studio', 'In the studio'], ['online', 'Online']] as const;
const ONLINE = [['live-group', 'Live group class'], ['live-1to1', 'Live one-to-one'], ['on-demand', 'Recorded on demand']] as const;
const toSlug = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export default function ProgramEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const [p, setP] = useState<Program | null>(isNew ? EMPTY : null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api<{ program: Program & { publishStatus: Program['status']; seoDescriptionCustom: string; seoTitle: string | null; durationMin?: number } }>(`/api/admin/programs?id=${id}`)
      .then(({ program: g }) =>
        setP({ ...EMPTY, ...g, status: g.publishStatus, durationMin: g.durationMin ?? '', seoTitle: g.seoTitle ?? '', seoDescription: g.seoDescriptionCustom, imageAlt: g.imageAlt ?? '' }),
      )
      .catch((e: Error) => setMessage({ kind: 'error', text: e.message }));
  }, [id, isNew]);

  if (!p) return <div className={styles.page} aria-busy="true">{message ? <p className={styles.formError}>{message.text}</p> : null}</div>;

  const set = <K extends keyof Program>(k: K, v: Program[K]) =>
    setP((cur) => {
      const next = { ...cur!, [k]: v };
      if (k === 'name' && !slugTouched) next.slug = toSlug(String(v));
      return next;
    });
  const toggle = (k: 'levels' | 'formats' | 'onlineFormats', value: string) => set(k, p[k].includes(value) ? p[k].filter((x) => x !== value) : [...p[k], value]);

  async function save(status: Program['status'], e?: FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const body = { ...p!, status, slug: p!.slug || undefined, durationMin: p!.durationMin === '' ? null : p!.durationMin };
      const r = isNew
        ? await api<{ id: string; slug: string }>('/api/admin/programs', { method: 'POST', json: body })
        : await api<{ id: string; slug: string }>(`/api/admin/programs?id=${id}`, { method: 'PUT', json: body });
      setP((cur) => ({ ...cur!, status, slug: r.slug }));
      setMessage({ kind: 'ok', text: status === 'published' ? 'Published. It now appears across the website and in the sitemap (within a minute).' : 'Saved as draft. It is not visible on the website.' });
      if (isNew) navigate(`/admin/programs/${r.id}`, { replace: true });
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
    if (!window.confirm('Delete this program permanently? Its page will stop existing.')) return;
    await api(`/api/admin/programs?id=${id}`, { method: 'DELETE' });
    navigate('/admin/programs');
  }

  const live = p.status === 'published';
  const checks = (k: 'levels' | 'formats' | 'onlineFormats', opts: readonly (readonly [string, string])[]) =>
    opts.map(([v, l]) => (
      <label key={v} className={styles.check}>
        <input type="checkbox" checked={p[k].includes(v)} onChange={() => toggle(k, v)} /> {l}
      </label>
    ));

  return (
    <form className={styles.page} onSubmit={(e) => save(p.status, e)} noValidate>
      <header className={styles.pageHead}>
        <div>
          <Link to="/admin/programs" className={styles.back}><ArrowLeft aria-hidden="true" /> Programs</Link>
          <h1 className={styles.h1}>{isNew ? 'New program' : p.name || 'Untitled'}</h1>
        </div>
        <div className={styles.headActions}>
          {live && !isNew ? (
            <a href={`/programs/${p.slug}`} target="_blank" rel="noopener" className={styles.ghostBtn}>
              <ExternalLink aria-hidden="true" /> View live<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ) : null}
          <span className={styles.badge} data-status={p.status}>{live ? 'Published' : 'Draft'}</span>
        </div>
      </header>

      {message ? <p className={message.kind === 'ok' ? styles.formOk : styles.formError} role={message.kind === 'ok' ? 'status' : 'alert'}>{message.text}</p> : null}

      <div className={styles.editorGrid}>
        <div className={styles.editorMain}>
          <p className={styles.muted}>Fields marked <span aria-hidden="true">*</span><span className="visually-hidden">as required</span> are required to publish.</p>
          <Field label="Program name" error={errors.name} required>
            <input value={p.name} maxLength={120} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Page address" hint="Changing it after publishing breaks old links." error={errors.slug} prefix="/programs/">
            <input value={p.slug} onChange={(e) => { setSlugTouched(true); set('slug', toSlug(e.target.value)); }} />
          </Field>
          <Field required label="One-sentence summary" hint="Shown in program lists and on the page under the title." error={errors.summary} count={{ value: p.summary.length, max: 200 }}>
            <textarea rows={2} maxLength={300} value={p.summary} onChange={(e) => set('summary', e.target.value)} />
          </Field>

          <fieldset className={styles.fieldset} data-invalid={Boolean(errors.levels) || undefined}>
            <legend>
              Suitable for <RequiredMark />
            </legend>
            <div className={styles.checks}>{checks('levels', LEVELS)}</div>
            {errors.levels ? <small className={styles.error}>{errors.levels}</small> : null}
          </fieldset>
          <fieldset className={styles.fieldset} data-invalid={Boolean(errors.formats) || undefined}>
            <legend>
              Where it runs <RequiredMark />
            </legend>
            <div className={styles.checks}>{checks('formats', FORMATS)}</div>
            {p.formats.includes('online') ? <div className={styles.checks}>{checks('onlineFormats', ONLINE)}</div> : null}
            {errors.formats ? <small className={styles.error}>{errors.formats}</small> : null}
          </fieldset>
          <div className={styles.row2}>
            <Field label="Length (minutes)" error={errors.durationMin}>
              <input type="number" inputMode="numeric" min={5} max={600} value={p.durationMin} onChange={(e) => set('durationMin', e.target.value === '' ? '' : Number(e.target.value))} />
            </Field>
            <Field label="Order on the website" hint="Lower numbers appear first." error={errors.sortOrder}>
              <input type="number" min={0} max={999} value={p.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value) || 0)} />
            </Field>
          </div>

          <MarkdownEditor id="program-body" label="Page content" rows={12} value={p.bodyMd} onChange={(v) => set('bodyMd', v)} hint="Describe the class: what happens, how it feels, what someone should know before joining." error={errors.bodyMd} />
          <Field label="How it is taught (optional)" error={errors.approach}>
            <textarea rows={2} maxLength={500} value={p.approach} onChange={(e) => set('approach', e.target.value)} />
          </Field>
          <LinesField label="What students can expect (one per line)" hint="Describe experiences, not medical outcomes." value={p.benefits} onChange={(v) => set('benefits', v)} error={errors.benefits} />
          <LinesField label="Who it suits (one per line)" value={p.suitableFor} onChange={(v) => set('suitableFor', v)} error={errors.suitableFor} />
        </div>

        <aside className={styles.editorSide}>
          <section className={styles.panel} aria-labelledby="publish-title">
            <h2 id="publish-title" className={styles.h2}>Publish</h2>
            <div className={styles.publishActions}>
              <button type="button" className={styles.primaryBtn} disabled={busy} onClick={() => save('published')}>{busy ? 'Saving…' : live ? 'Update' : 'Publish'}</button>
              <button type="button" className={styles.ghostBtn} disabled={busy} onClick={() => save('draft')}>{live ? 'Unpublish (make draft)' : 'Save draft'}</button>
            </div>
            {!isNew ? <button type="button" className={styles.dangerLink} onClick={remove}>Delete program</button> : null}
          </section>
          <section className={styles.panel} aria-labelledby="img-title">
            <h2 id="img-title" className={styles.h2}>Photo</h2>
            <ImageField label="Program photo" url={p.imageUrl} alt={p.imageAlt} onChange={(url, alt) => { set('imageUrl', url); set('imageAlt', alt); }} error={errors.imageUrl} />
          </section>
          <SeoPanel
            path={`/programs/${p.slug || 'program'}`}
            title={p.seoTitle}
            description={p.seoDescription}
            fallbackTitle={p.name ? `${p.name} yoga` : 'Program name'}
            fallbackDescription={p.summary}
            onTitle={(v) => set('seoTitle', v)}
            onDescription={(v) => set('seoDescription', v)}
            errors={errors}
          />
        </aside>
      </div>
    </form>
  );
}
