import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, Mail, Download } from 'lucide-react';
import WhatsAppIcon from '../components/brand/WhatsAppIcon';
import { api, ApiError } from './api';
import styles from './admin.module.css';

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  format: string;
  online_format: string | null;
  program: string | null;
  preferred_time: string | null;
  start_date: string | null;
  intent: string;
  message: string | null;
  source: string | null;
  status: 'new' | 'contacted' | 'enrolled' | 'closed';
  notes: string | null;
  created_at: string;
};

const STATUSES = [
  ['new', 'New'],
  ['contacted', 'Contacted'],
  ['enrolled', 'Enrolled'],
  ['closed', 'Closed'],
] as const;
const INTENT: Record<string, string> = { trial: 'Wants to try a class', registration: 'Wants to join regular classes', enquiry: 'Has a question' };
const when = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export default function Enquiries() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const [q, setQ] = useState('');
  const [data, setData] = useState<{ items: Enquiry[]; total: number; counts: Record<string, number> } | null>(null);
  const [open, setOpen] = useState<string | null>(params.get('open'));
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const p = new URLSearchParams();
    if (status) p.set('status', status);
    if (q) p.set('q', q);
    api<typeof data & object>(`/api/admin/enquiries?${p}`)
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [status, q]);

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  async function update(id: string, patch: Partial<Pick<Enquiry, 'status' | 'notes'>>) {
    try {
      await api(`/api/admin/enquiries?id=${id}`, { method: 'PATCH', json: patch });
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save.');
    }
  }

  async function remove(e: Enquiry) {
    if (!window.confirm(`Delete the enquiry from ${e.name}? This cannot be undone.`)) return;
    await api(`/api/admin/enquiries?id=${e.id}`, { method: 'DELETE' }).catch(() => {});
    setOpen(null);
    load();
  }

  const total = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <h1 className={styles.h1}>Enquiries</h1>
        <a className={styles.ghostBtn} href={`/api/admin/enquiries?format=csv${status ? `&status=${status}` : ''}`}>
          <Download aria-hidden="true" /> Export CSV
        </a>
      </header>
      {error ? <p className={styles.formError} role="alert">{error}</p> : null}

      <div className={styles.toolbar}>
        <div className={styles.chips} role="group" aria-label="Filter by status">
          <button type="button" aria-pressed={!status} onClick={() => setParams({})}>
            All <span>{total}</span>
          </button>
          {STATUSES.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={status === key} onClick={() => setParams({ status: key })}>
              {label} <span>{data?.counts[key] ?? 0}</span>
            </button>
          ))}
        </div>
        <label className={styles.search}>
          <span className="visually-hidden">Search enquiries</span>
          <input type="search" placeholder="Search name, phone, email, program" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      {data && !data.items.length ? (
        <div className={styles.empty}>
          {status || q ? (
            <>
              <strong>Nothing matches.</strong>
              <span>No enquiries {status ? `marked “${status}”` : ''}{q ? ` matching “${q}”` : ''}. Try another filter.</span>
            </>
          ) : (
            <>
              <strong>No enquiries yet.</strong>
              <span>When someone sends the contact form, it appears here (and is emailed to you if Resend is set up).</span>
            </>
          )}
        </div>
      ) : null}

      <ul role="list" className={styles.leads}>
        {data?.items.map((e) => {
          const isOpen = open === e.id;
          const wa = `https://wa.me/${e.phone.replace(/\D/g, '')}`;
          return (
            <li key={e.id} className={styles.lead} data-status={e.status}>
              <button type="button" className={styles.leadHead} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : e.id)}>
                <span className={styles.leadName}>{e.name}</span>
                <span className={styles.leadMeta}>
                  {e.format === 'online' ? 'Online' : 'Studio'}
                  {e.program ? ` · ${e.program}` : ''}
                </span>
                <span className={styles.leadDate}>{when.format(new Date(e.created_at))}</span>
                <span className={styles.badge} data-status={e.status}>
                  {STATUSES.find(([k]) => k === e.status)?.[1]}
                </span>
              </button>
              {isOpen ? (
                <div className={styles.leadBody}>
                  <div className={styles.contactRow}>
                    <a href={`tel:${e.phone}`} className={styles.ghostBtn}><Phone aria-hidden="true" /> {e.phone}</a>
                    <a href={wa} target="_blank" rel="noopener noreferrer" className={styles.ghostBtn}><WhatsAppIcon size={16} /> WhatsApp</a>
                    {e.email ? <a href={`mailto:${e.email}`} className={styles.ghostBtn}><Mail aria-hidden="true" /> {e.email}</a> : null}
                  </div>
                  <dl className={styles.facts}>
                    <div><dt>Wants to</dt><dd>{INTENT[e.intent] ?? e.intent}</dd></div>
                    {e.online_format ? <div><dt>Online format</dt><dd>{e.online_format}</dd></div> : null}
                    {e.preferred_time ? <div><dt>Preferred time</dt><dd>{e.preferred_time}</dd></div> : null}
                    {e.start_date ? <div><dt>Start</dt><dd>{e.start_date}</dd></div> : null}
                    {e.source ? <div><dt>Sent from</dt><dd>{e.source}</dd></div> : null}
                  </dl>
                  {e.message ? <p className={styles.message}>{e.message}</p> : null}
                  <div className={styles.leadActions}>
                    <label className={styles.fieldInline}>
                      <span>Status</span>
                      <select value={e.status} onChange={(ev) => update(e.id, { status: ev.target.value as Enquiry['status'] })}>
                        {STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                      </select>
                    </label>
                    <Notes initial={e.notes ?? ''} onSave={(notes) => update(e.id, { notes })} />
                    <button type="button" className={styles.dangerLink} onClick={() => remove(e)}>Delete enquiry</button>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Notes({ initial, onSave }: { initial: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(initial);
  return (
    <label className={styles.field}>
      <span>Private notes</span>
      <textarea rows={2} value={v} maxLength={2000} onChange={(e) => setV(e.target.value)} onBlur={() => v !== initial && onSave(v)} placeholder="e.g. Called on Monday, trial booked for Thursday 7am" />
    </label>
  );
}
