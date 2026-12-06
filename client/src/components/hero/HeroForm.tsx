import { useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { submitEnquiry, type SubmitResult } from '../../lib/api';
import { hasWhatsApp, whatsAppHref } from '../../lib/contact';
import { validateField, type EnquiryForm, type FieldErrors } from '../../lib/validation';
import styles from './HeroForm.module.css';

type Fields = Pick<EnquiryForm, 'name' | 'phone' | 'email' | 'format' | 'consent'>;
const ORDER: (keyof Fields)[] = ['name', 'phone', 'email', 'format', 'consent'];

/** The quick enquiry in the home hero: mobile required, email optional. Same API, spam traps and rules as /contact. */
export default function HeroForm() {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const [form, setForm] = useState<Fields>({ name: '', phone: '', email: '', format: '', consent: false });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [website, setWebsite] = useState(''); // honeypot
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  const full = (f: Fields): EnquiryForm => ({ ...f, onlineFormat: f.format === 'online' ? 'not-sure' : '', program: '', preferredTime: '', startDate: '', intent: 'trial', message: '' });

  const update = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    const next = { ...form, [k]: v };
    setForm(next);
    if (errors[k]) setErrors((e) => ({ ...e, [k]: validateField(k, full(next)) }));
  };
  const blur = (k: keyof Fields) => {
    if (k === 'email' || form[k]) setErrors((e) => ({ ...e, [k]: validateField(k, full(form)) }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found: FieldErrors = {};
    for (const k of ORDER) {
      const msg = validateField(k, full(form));
      if (msg) found[k] = msg;
    }
    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus('submitting');
    const r = await submitEnquiry(full(form), { elapsedMs: Date.now() - startedAt.current, website, source: '/ (home hero)' });
    setResult(r);
    if (r.kind === 'success') {
      setStatus('success');
      requestAnimationFrame(() => doneRef.current?.focus());
    } else {
      setStatus('error');
      if (r.kind === 'invalid') setErrors((prev) => ({ ...prev, ...r.errors }));
    }
  }

  if (status === 'success') {
    const first = form.name.trim().split(/\s+/)[0];
    const wa = whatsAppHref({ format: form.format || undefined, intent: 'trial' });
    return (
      <div className={styles.card} role="status">
        <h2 ref={doneRef} tabIndex={-1} className={styles.title}>
          Thank you, {first}.
        </h2>
        <p className={styles.note}>
          {result?.kind === 'success' && result.duplicate ? 'We already have your request, so there is no need to send it again. ' : 'We have your request. '}
          We will contact you on <strong>{form.phone}</strong> to find a class that suits you.
        </p>
        {hasWhatsApp && wa ? (
          <p className={styles.note}>
            In a hurry? <a href={wa} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
            <span className="visually-hidden"> (opens in a new tab)</span>.
          </p>
        ) : null}
      </div>
    );
  }

  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={id(`${k}-err`)} className={styles.error}>
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof Fields, hint?: string) => ({
    'aria-invalid': Boolean(errors[k]) || undefined,
    'aria-describedby': [hint, errors[k] ? id(`${k}-err`) : undefined].filter(Boolean).join(' ') || undefined,
  });

  return (
    <form ref={formRef} className={styles.card} onSubmit={onSubmit} noValidate aria-labelledby={id('title')}>
      <h2 id={id('title')} className={styles.title}>
        Request a class
      </h2>
      <p className={styles.note}>Leave your number and we will get back to you to find a class that suits you.</p>

      <div className={styles.pair}>
      <div className={styles.field}>
        <label htmlFor={id('name')}>
          Your name <span aria-hidden="true">*</span>
        </label>
        <input id={id('name')} name="name" autoComplete="name" required value={form.name} onChange={(e) => update('name', e.target.value)} onBlur={() => blur('name')} {...a11y('name')} />
        {err('name')}
      </div>

      <div className={styles.field}>
        <label htmlFor={id('phone')}>
          Mobile number <span aria-hidden="true">*</span>
        </label>
        <input
          id={id('phone')}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          placeholder="98765 43210"
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
          onBlur={() => blur('phone')}
          {...a11y('phone')}
        />
        {err('phone')}
      </div>
      </div>

      <div className={styles.field}>
        <label htmlFor={id('email')}>
          Email <span className={styles.optional}>(optional)</span>
        </label>
        <input id={id('email')} name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} onBlur={() => blur('email')} {...a11y('email')} />
        {err('email')}
      </div>

      <fieldset className={styles.fieldset} {...a11y('format')}>
        <legend>
          Where would you like to practise? <span aria-hidden="true">*</span>
        </legend>
        <div className={styles.toggle}>
          {(
            [
              ['studio', 'In the studio'],
              ['online', 'Online'],
            ] as const
          ).map(([v, label]) => (
            <label key={v}>
              <input type="radio" name="format" value={v} checked={form.format === v} onChange={() => update('format', v)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {err('format')}
      </fieldset>

      <div className={styles.hp} aria-hidden="true">
        <label htmlFor={id('website')}>Website</label>
        <input id={id('website')} name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div>
        <label className={styles.consent}>
          <input type="checkbox" name="consent" checked={form.consent} onChange={(e) => update('consent', e.target.checked)} {...a11y('consent')} />
          <span>
            I agree that Antarang may contact me about this request. <span aria-hidden="true">*</span>{' '}
            <a href="/privacy" target="_blank" rel="noopener">
              Privacy policy<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </span>
        </label>
        {err('consent')}
      </div>

      {status === 'error' && result && result.kind !== 'success' ? (
        <p className={styles.formError} role="alert">
          {result.message}
        </p>
      ) : null}

      <button type="submit" className={styles.submit} disabled={status === 'submitting'} aria-busy={status === 'submitting' || undefined}>
        {status === 'submitting' ? 'Sending…' : 'Request a class'}
      </button>
      <p className={styles.more}>
        Have a question first? <Link to="/contact">Use the full contact form</Link>
      </p>
    </form>
  );
}
