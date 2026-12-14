import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from './api';
import styles from './admin.module.css';

type Row = { id: string; slug: string; title: string; publishStatus: 'draft' | 'published'; showIn: 'none' | 'menu' | 'footer'; sortOrder: number };
const WHERE = { none: 'Link only', menu: 'Menu + footer', footer: 'Footer' } as const;

export default function PagesList() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ pages: Row[] }>('/api/admin/pages')
      .then((r) => setRows(r.pages))
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <h1 className={styles.h1}>Pages</h1>
        <Link to="/admin/pages/new" className={styles.primaryBtn}>
          <Plus aria-hidden="true" /> New page
        </Link>
      </header>
      <p className={styles.muted}>
        Build your own pages from blocks: text, photos, photo with text, questions and answers, a photo gallery and call-to-action buttons. Each page gets
        its own address on the website (for example <code>/yoga-for-pregnancy</code>), is added to the sitemap when published, and can appear in the menu
        or footer.
      </p>
      {error ? <p className={styles.formError} role="alert">{error}</p> : null}
      {rows && !rows.length ? (
        <div className={styles.emptyState}>
          <p>No pages yet.</p>
          <Link to="/admin/pages/new" className={styles.primaryBtn}>Create the first page</Link>
        </div>
      ) : null}
      {rows?.length ? (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Page</th>
              <th scope="col">Shown in</th>
              <th scope="col">Order</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link to={`/admin/pages/${r.id}`} className={styles.rowLink}>{r.title}</Link>
                  <small className={styles.slug}>/{r.slug}</small>
                </td>
                <td>{WHERE[r.showIn]}</td>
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
