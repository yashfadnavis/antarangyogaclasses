import { cloneElement, isValidElement, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { uploadImage, ApiError } from './api';
import styles from './admin.module.css';

/**
 * Label + control + hint/counter/error. The label holds only the label text; hint, counter and error are linked to the
 * control with aria-describedby, so screen readers announce "Title, edit text" and then the guidance.
 */
export function Field({ label, hint, error, children, count, prefix, required }: { label: string; hint?: string; error?: string; children: ReactNode; count?: { value: number; max: number }; prefix?: string; required?: boolean }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, count && `${id}-count`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, 'aria-required': required || undefined })
    : children;
  return (
    <div className={styles.field} data-invalid={Boolean(error) || undefined}>
      <span className={styles.labelRow}>
        <label htmlFor={id}>
          {label}
          {required ? <RequiredMark /> : null}
        </label>
        {count ? (
          <small id={`${id}-count`} className={styles.counter} data-over={count.value > count.max || undefined}>
            {count.value}/{count.max}
            <span className="visually-hidden"> characters used</span>
          </small>
        ) : null}
      </span>
      {hint ? <small id={`${id}-hint`} className={styles.hint}>{hint}</small> : null}
      {prefix ? (
        <div className={styles.slugInput}>
          <span aria-hidden="true">{prefix}</span>
          {control}
        </div>
      ) : (
        control
      )}
      {error ? <small id={`${id}-err`} className={styles.error}>{error}</small> : null}
    </div>
  );
}

/** One item per line: for lists like benefits or tags. */
export function LinesField({ label, hint, value, onChange, error }: { label: string; hint?: string; value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const [text, setText] = useState(value.join('\n'));
  return (
    <Field label={label} hint={hint} error={error}>
      <textarea rows={Math.max(3, value.length + 1)} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => onChange(text.split('\n').map((s) => s.trim()).filter(Boolean))} />
    </Field>
  );
}

export function ImageField({ label, url, alt, onChange, error }: { label: string; url: string | null; alt: string; onChange: (url: string | null, alt: string) => void; error?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function pick(file: File) {
    setBusy(true);
    setErr(null);
    try {
      onChange(await uploadImage(file), alt);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.field}>
      <span>{label}</span>
      <div className={styles.imageField}>
        {url ? (
          <div className={styles.imagePreview}>
            <img src={url} alt="" />
            <button type="button" className={styles.imageRemove} onClick={() => onChange(null, alt)} aria-label="Remove image">
              <X />
            </button>
          </div>
        ) : null}
        <button type="button" className={styles.ghostBtn} onClick={() => input.current?.click()} disabled={busy}>
          <ImagePlus aria-hidden="true" /> {busy ? 'Uploading…' : url ? 'Replace image' : 'Upload image'}
        </button>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
      </div>
      {url ? (
        <Field label="Image description (alt text)" hint="Describe what the photo shows, for screen readers and search engines.">
          <input value={alt} maxLength={250} onChange={(e) => onChange(url, e.target.value)} />
        </Field>
      ) : null}
      {err || error ? <small className={styles.error} role="alert">{err ?? error}</small> : null}
    </div>
  );
}

/** How the page will look in a Google result, with length guidance. */
export function SeoPanel({
  path,
  title,
  description,
  fallbackTitle,
  fallbackDescription,
  onTitle,
  onDescription,
  errors,
}: {
  path: string;
  title: string;
  description: string;
  fallbackTitle: string;
  fallbackDescription: string;
  onTitle: (v: string) => void;
  onDescription: (v: string) => void;
  errors: Record<string, string>;
}) {
  const site = typeof window !== 'undefined' ? window.location.host : 'yourdomain';
  const shownTitle = `${title || fallbackTitle} | Antarang Yoga Classes`;
  return (
    <section className={styles.panel} aria-labelledby="seo-title">
      <h2 id="seo-title" className={styles.h2}>Search appearance</h2>
      <div className={styles.serp} aria-hidden="true">
        <p className={styles.serpUrl}>{site}{path}</p>
        <p className={styles.serpTitle}>{shownTitle.length > 62 ? `${shownTitle.slice(0, 60)}…` : shownTitle}</p>
        <p className={styles.serpDesc}>{(description || fallbackDescription || 'Add a description…').slice(0, 160)}</p>
      </div>
      <Field label="Search title (optional)" hint="Leave empty to use the page title." count={{ value: title.length, max: 60 }} error={errors.seoTitle}>
        <input value={title} maxLength={70} onChange={(e) => onTitle(e.target.value)} />
      </Field>
      <Field label="Search description (optional)" hint="One or two sentences that make someone want to click. Leave empty to use the summary." count={{ value: description.length, max: 160 }} error={errors.seoDescription}>
        <textarea rows={3} value={description} maxLength={170} onChange={(e) => onDescription(e.target.value)} />
      </Field>
    </section>
  );
}

/** Visible asterisk; screen readers hear "required" instead. */
export function RequiredMark() {
  return (
    <>
      <span aria-hidden="true" className={styles.req}> *</span>
      <span className="visually-hidden"> (required)</span>
    </>
  );
}
