import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from './api';
import styles from './admin.module.css';

type Row = { id: string; slug: string; name: string; publishStatus: 'draft' | 'published'; formats: string[]; sortOrder: number; sample: boolean };

export default function ProgramsList() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ programs: Row[] }>('/api/admin/programs')
      .then((r) => setRows(r.programs))
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <h1 className={styles.h1}>Programs</h1>
        <Link to="/admin/programs/new" className={styles.primaryBtn}>
          <Plus aria-hidden="true" /> New program
        </Link>
      </header>
      <p className={styles.muted}>
        Each program is a service page at <code>/programs/…</code>. Published programs appear on the home page, the Programs page, in the enquiry form,
        footer and sitemap.
      </p>
      {error ? <p className={styles.formError} role="alert">{error}</p> : null}
      {rows && !rows.length ? (
        <div className={styles.emptyState}>
          <p>No programs yet. Until you publish one, the website shows “Our program list is being finalised”.</p>
          <Link to="/admin/programs/new" className={styles.primaryBtn}>Add the first program</Link>
        </div>
      ) : null}
      {rows?.length ? (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Program</th>
              <th scope="col">Where</th>
              <th scope="col">Order</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link to={`/admin/programs/${r.id}`} className={styles.rowLink}>{r.name}</Link>
                  <small className={styles.slug}>/programs/{r.slug}{r.sample ? ' · sample (development only)' : ''}</small>
                </td>
                <td>{r.formats.map((f) => (f === 'online' ? 'Online' : 'Studio')).join(' + ')}</td>
                <td>{r.sortOrder}</td>
                <td><span className={styles.badge} data-status={r.publishStatus}>{r.publishStatus === 'published' ? 'Published' : 'Draft'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}
