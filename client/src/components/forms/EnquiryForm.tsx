import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Button, ButtonA } from '../common/Button';
import { ONLINE_FORMAT_LABEL, usePrograms } from '../../content';
import { submitEnquiry, type SubmitResult } from '../../lib/api';
import { validateAll, validateField, type EnquiryForm as Form, type FieldErrors } from '../../lib/validation';
import { contact, hasWhatsApp, telHref, whatsAppHref } from '../../lib/contact';
import styles from './EnquiryForm.module.css';

const NOT_SURE = 'Not sure, please help me choose';
const ONLINE_OPTIONS = ['live-group', 'live-1to1', 'on-demand'] as const;
const TIMES: { value: Form['preferredTime']; label: string }[] = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'weekend', label: 'Weekends' },
  { value: 'flexible', label: 'I’m flexible' },
];
const FIELD_ORDER: (keyof Form)[] = ['name', 'phone', 'email', 'format', 'onlineFormat', 'message', 'consent'];
const FIELD_LABEL: Partial<Record<keyof Form, string>> = {
  name: 'Name',
  phone: 'Phone',
  email: 'Email',
  format: 'Studio or online',
  onlineFormat: 'Online format',
  message: 'Message',
  consent: 'Consent',
};

type Status = 'idle' | 'submitting' | 'success' | 'error';

export default function EnquiryForm() {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const programs = usePrograms() ?? [];

  const initial = useMemo<Form>(() => {
    const format = params.get('format');
    const online = params.get('online');
    const intent = params.get('intent');
    return {
      name: '',
      phone: '',
      email: '',
      format: format === 'studio' || format === 'online' ? format : '',
      onlineFormat: ONLINE_OPTIONS.includes(online as (typeof ONLINE_OPTIONS)[number]) ? (online as Form['onlineFormat']) : '',
      program: (params.get('program') ?? '').slice(0, 80),
      preferredTime: '',
      startDate: '',
      intent: intent === 'trial' || intent === 'registration' ? intent : 'enquiry',
      message: '',
      consent: false,
    };
  }, [params]);

  const [form, setForm] = useState<Form>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [website, setWebsite] = useState(''); // honeypot
  const startedAt = useRef(Date.now());
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Set after mount so prerendered HTML and the first client render match (the build date is not today).
  const [today, setToday] = useState<string>();
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);

  useEffect(() => setForm(initial), [initial]);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const update = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (touched[key] || errors[key]) setErrors((e) => ({ ...e, [key]: validateField(key, next) }));
      if (key === 'format') setErrors((e) => ({ ...e, onlineFormat: undefined }));
      return next;
    });
  };
  const blur = (key: keyof Form) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors((e) => ({ ...e, [key]: validateField(key, form) }));
  };

  const programOptions = useMemo(() => {
    const names = programs.filter((p) => !form.format || p.formats.includes(form.format)).map((p) => p.name);
    if (form.program && form.program !== NOT_SURE && !names.includes(form.program)) names.unshift(form.program);
    return names;
  }, [programs, form.format, form.program]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'submitting') return; // double-submit guard
    const v = validateAll(form);
    setErrors(v);
    setTouched(Object.fromEntries(FIELD_ORDER.map((k) => [k, true])));
    if (Object.values(v).some(Boolean)) {
      setStatus('error');
      setResult(null);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setStatus('submitting');
    abortRef.current = new AbortController();
    const r = await submitEnquiry(
      form,
      { elapsedMs: Date.now() - startedAt.current, website, source: pathname },
      abortRef.current.signal,
    );
    setResult(r);
    if (r.kind === 'success') {
      setStatus('success');
    } else {
      setStatus('error');
      if (r.kind === 'invalid') setErrors((prev) => ({ ...prev, ...r.errors }));
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  }

  const errorList = FIELD_ORDER.filter((k) => errors[k]);
  const wa = whatsAppHref({ format: form.format || undefined, program: form.program && form.program !== NOT_SURE ? form.program : undefined, intent: form.intent });

  if (status === 'success') {
    const first = form.name.trim().split(/\s+/)[0];
    return (
      <div className={styles.success} role="status">
        <h3 ref={successRef} tabIndex={-1} className={styles.successTitle}>
          Thank you, {first}.
        </h3>
        <p>
          {result?.kind === 'success' && result.duplicate
            ? 'We already have your request from a few minutes ago, so there is no need to send it again.'
            : 'We have received your request.'}{' '}
          We will contact you on <strong>{form.phone}</strong> to confirm the details. Your place is confirmed only when we reply.
        </p>
        {hasWhatsApp && wa ? (
          <p className={styles.muted}>
            In a hurry? <a href={wa} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
            <span className="visually-hidden"> (opens in a new tab)</span>.
          </p>
        ) : null}
      </div>
    );
  }

  const serverMessage = result && result.kind !== 'success' && result.kind !== 'invalid' ? result.message : null;

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate aria-describedby={id('req')}>
      <p id={id('req')} className={styles.req}>
        Fields marked <span aria-hidden="true">*</span>
        <span className="visually-hidden">with an asterisk</span> are required.
      </p>

      {status === 'error' && (errorList.length || serverMessage) ? (
        <div ref={summaryRef} className={styles.summary} role="alert" tabIndex={-1}>
          {serverMessage ? (
            <>
              <p className={styles.summaryTitle}>Your request was not sent.</p>
              <p>{serverMessage}</p>
              <p>
                Your details are still here, so you can try again.
                {hasWhatsApp && wa ? (
                  <>
                    {' '}Or <a href={wa} target="_blank" rel="noopener noreferrer">send it on WhatsApp</a>.
                  </>
                ) : contact.phone ? (
                  <>
                    {' '}Or call us on <a href={telHref(contact.phone)}>{contact.phone}</a>.
                  </>
                ) : contact.email ? (
                  <>
                    {' '}Or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.
                  </>
                ) : null}
              </p>
            </>
          ) : (
            <>
              <p className={styles.summaryTitle}>
                Please check {errorList.length === 1 ? 'this field' : `these ${errorList.length} fields`}:
              </p>
              <ul>
                {errorList.map((k) => (
                  <li key={k}>
                    <a
                      href={`#${id(k)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        const el = document.getElementById(id(k));
                        el?.focus();
                        el?.scrollIntoView({ block: 'center' });
                      }}
                    >
                      {FIELD_LABEL[k]}: {errors[k]}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>
          How would you like to practise? <span aria-hidden="true">*</span>
        </legend>
        <div className={styles.choiceRow} role="radiogroup" aria-describedby={errors.format ? id('format-err') : undefined}>
          {(['studio', 'online'] as const).map((f, i) => (
            <label key={f} className={styles.choice}>
              <input
                id={i === 0 ? id('format') : undefined}
                type="radio"
                name="format"
                value={f}
                checked={form.format === f}
                onChange={() => update('format', f)}
                aria-invalid={Boolean(errors.format) || undefined}
              />
              <span className={styles.choiceBody}>
                <span className={styles.choiceTitle}>{f === 'studio' ? 'In the studio' : 'Online'}</span>
                <span className={styles.choiceNote}>{f === 'studio' ? 'Classes in person' : 'Live or recorded, from anywhere'}</span>
              </span>
            </label>
          ))}
        </div>
        {errors.format ? (
          <p id={id('format-err')} className={styles.error}>
            {errors.format}
          </p>
        ) : null}
      </fieldset>

      {form.format === 'online' ? (
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>
            Which kind of online class? <span aria-hidden="true">*</span>
          </legend>
          <div className={styles.pills}>
            {[...ONLINE_OPTIONS, 'not-sure' as const].map((o, i) => (
              <label key={o} className={styles.pill}>
                <input
                  id={i === 0 ? id('onlineFormat') : undefined}
                  type="radio"
                  name="onlineFormat"
                  value={o}
                  checked={form.onlineFormat === o}
                  onChange={() => update('onlineFormat', o)}
                  aria-invalid={Boolean(errors.onlineFormat) || undefined}
                />
                <span>{o === 'not-sure' ? 'Not sure yet' : ONLINE_FORMAT_LABEL[o]}</span>
              </label>
            ))}
          </div>
          {errors.onlineFormat ? <p className={styles.error}>{errors.onlineFormat}</p> : null}
        </fieldset>
      ) : null}

      <div className={styles.row}>
        <Field id={id('name')} label="Your name" required error={errors.name}>
          <input
            id={id('name')}
            name="name"
            autoComplete="name"
            value={form.name}
            maxLength={80}
            onChange={(e) => update('name', e.target.value)}
            onBlur={() => blur('name')}
            aria-invalid={Boolean(errors.name) || undefined}
            aria-describedby={errors.name ? `${id('name')}-err` : undefined}
            aria-required="true"
          />
        </Field>
        <Field id={id('phone')} label="Phone (WhatsApp if possible)" required error={errors.phone} hint="We’ll use this to confirm your class.">
          <input
            id={id('phone')}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.phone}
            maxLength={20}
            onChange={(e) => update('phone', e.target.value)}
            onBlur={() => blur('phone')}
            aria-invalid={Boolean(errors.phone) || undefined}
            aria-describedby={`${id('phone')}-hint${errors.phone ? ` ${id('phone')}-err` : ''}`}
            aria-required="true"
          />
        </Field>
      </div>

      <div className={styles.row}>
        <Field id={id('email')} label="Email (optional)" error={errors.email}>
          <input
            id={id('email')}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={form.email}
            maxLength={120}
            onChange={(e) => update('email', e.target.value)}
            onBlur={() => blur('email')}
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? `${id('email')}-err` : undefined}
          />
        </Field>
        <Field id={id('program')} label="Program you’re interested in">
          <select id={id('program')} name="program" value={form.program} onChange={(e) => update('program', e.target.value)}>
            <option value="">Choose a program (optional)</option>
            {programOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
            <option value={NOT_SURE}>{NOT_SURE}</option>
          </select>
        </Field>
      </div>

      <div className={styles.row}>
        <Field id={id('time')} label="Preferred time">
          <select id={id('time')} name="preferredTime" value={form.preferredTime} onChange={(e) => update('preferredTime', e.target.value as Form['preferredTime'])}>
            <option value="">Any time (optional)</option>
            {TIMES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id={id('start')} label="When would you like to start?">
          <input
            id={id('start')}
            name="startDate"
            type="date"
            value={form.startDate}
            min={today}
            onChange={(e) => update('startDate', e.target.value)}
          />
        </Field>
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>What would you like to do?</legend>
        <div className={styles.pills}>
          {(
            [
              ['trial', 'Try a class'],
              ['registration', 'Join regular classes'],
              ['enquiry', 'Just ask a question'],
            ] as const
          ).map(([v, l]) => (
            <label key={v} className={styles.pill}>
              <input type="radio" name="intent" value={v} checked={form.intent === v} onChange={() => update('intent', v)} />
              <span>{l}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field id={id('message')} label="Anything we should know?" error={errors.message} hint="Your experience, any injuries, or questions. Optional.">
        <textarea
          id={id('message')}
          name="message"
          rows={4}
          maxLength={1500}
          value={form.message}
          onChange={(e) => update('message', e.target.value)}
          onBlur={() => blur('message')}
          aria-invalid={Boolean(errors.message) || undefined}
          aria-describedby={`${id('message')}-hint${errors.message ? ` ${id('message')}-err` : ''}`}
        />
      </Field>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div className={styles.hp} aria-hidden="true">
        <label htmlFor={id('website')}>Website</label>
        <input id={id('website')} name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className={styles.consentWrap}>
        <label className={styles.consent}>
          <input
            id={id('consent')}
            type="checkbox"
            name="consent"
            checked={form.consent}
            onChange={(e) => update('consent', e.target.checked)}
            aria-invalid={Boolean(errors.consent) || undefined}
            aria-describedby={errors.consent ? `${id('consent')}-err` : undefined}
          />
          <span>
            I agree that Antarang may contact me by phone, WhatsApp or email about this request. <span aria-hidden="true">*</span>{' '}
            <a href="/privacy" target="_blank" rel="noopener">
              Privacy policy
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </span>
        </label>
        {errors.consent ? (
          <p id={`${id('consent')}-err`} className={styles.error}>
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div className={styles.submitRow}>
        <Button type="submit" size="lg" disabled={status === 'submitting'} aria-busy={status === 'submitting' || undefined}>
          {status === 'submitting' ? 'Sending your request…' : form.intent === 'trial' ? 'Send trial request' : 'Send request'}
        </Button>
        {hasWhatsApp && wa ? (
          <ButtonA href={wa} variant="text">
            Or ask on WhatsApp
          </ButtonA>
        ) : null}
      </div>
      <p className={styles.small}>We reply to confirm. Sending this form does not book a place on its own.</p>
    </form>
  );
}

function Field({ id, label, required, error, hint, children }: { id: string; label: string; required?: boolean; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className={styles.field} data-invalid={Boolean(error) || undefined}>
      <label htmlFor={id} className={styles.label}>
        {label} {required ? <span aria-hidden="true">*</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-err`} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
