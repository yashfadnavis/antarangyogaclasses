import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from './api';
import styles from './admin.module.css';

type Row = { id: string; slug: string; title: string; status: 'draft' | 'published'; publishedAt: string | null; updatedAt: string };
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export default function PostsList() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ posts: Row[] }>('/api/admin/posts')
      .then((r) => setRows(r.posts))
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <h1 className={styles.h1}>Journal</h1>
        <Link to="/admin/journal/new" className={styles.primaryBtn}>
          <Plus aria-hidden="true" /> New article
        </Link>
      </header>
      {error ? <p className={styles.formError} role="alert">{error}</p> : null}
      {rows && !rows.length ? (
        <div className={styles.emptyState}>
          <p>No articles yet. Your first article will appear at <code>/blog</code>, on the home page and in the sitemap as soon as you publish it.</p>
          <Link to="/admin/journal/new" className={styles.primaryBtn}>Write the first article</Link>
        </div>
      ) : null}
      {rows?.length ? (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Status</th>
              <th scope="col">Published</th>
              <th scope="col">Last edited</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link to={`/admin/journal/${r.id}`} className={styles.rowLink}>{r.title}</Link>
                  <small className={styles.slug}>/blog/{r.slug}</small>
                </td>
                <td><span className={styles.badge} data-status={r.status}>{r.status === 'published' ? 'Published' : 'Draft'}</span></td>
                <td>{r.publishedAt ? date.format(new Date(r.publishedAt)) : '–'}</td>
                <td>{date.format(new Date(r.updatedAt))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}
