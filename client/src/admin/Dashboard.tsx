import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api';
import styles from './admin.module.css';

type Counts = { enquiries: Record<string, number>; posts: { published: number; draft: number }; programs: { published: number; draft: number } };

export default function Dashboard() {
  const [c, setC] = useState<Counts | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<{ counts: Record<string, number> }>('/api/admin/enquiries?limit=1'),
      api<{ posts: { status: string }[] }>('/api/admin/posts'),
      api<{ programs: { publishStatus: string }[] }>('/api/admin/programs'),
    ])
      .then(([e, p, g]) =>
        setC({
          enquiries: e.counts,
          posts: { published: p.posts.filter((x) => x.status === 'published').length, draft: p.posts.filter((x) => x.status !== 'published').length },
          programs: { published: g.programs.filter((x) => x.publishStatus === 'published').length, draft: g.programs.filter((x) => x.publishStatus !== 'published').length },
        }),
      )
      .catch((err: Error) => setError(err.message));
  }, []);

  const site = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <h1 className={styles.h1}>Overview</h1>
      </header>
      {error ? <p className={styles.formError} role="alert">{error}</p> : null}

      <div className={styles.stats}>
        <Link to="/admin/enquiries?status=new" className={styles.stat}>
          <span className={styles.statNum}>{c ? (c.enquiries.new ?? 0) : '–'}</span>
          <span className={styles.statLabel}>New enquiries to reply to</span>
        </Link>
        <Link to="/admin/journal" className={styles.stat}>
          <span className={styles.statNum}>{c ? c.posts.published : '–'}</span>
          <span className={styles.statLabel}>Published articles{c?.posts.draft ? `, ${c.posts.draft} draft${c.posts.draft > 1 ? 's' : ''}` : ''}</span>
        </Link>
        <Link to="/admin/programs" className={styles.stat}>
          <span className={styles.statNum}>{c ? c.programs.published : '–'}</span>
          <span className={styles.statLabel}>Published programs{c?.programs.draft ? `, ${c.programs.draft} draft${c.programs.draft > 1 ? 's' : ''}` : ''}</span>
        </Link>
      </div>

      <div className={styles.split}>
        <section className={styles.panel} aria-labelledby="quick">
          <h2 id="quick" className={styles.h2}>Quick actions</h2>
          <ul role="list" className={styles.quick}>
            <li><Link to="/admin/pages/new">Create a new page</Link></li>
            <li><Link to="/admin/journal/new">Write a journal article</Link></li>
            <li><Link to="/admin/programs/new">Add a program or service page</Link></li>
            <li><Link to="/admin/enquiries">Reply to enquiries</Link></li>
          </ul>
        </section>
        <section className={styles.panel} aria-labelledby="seo">
          <h2 id="seo" className={styles.h2}>Search engines and AI assistants</h2>
          <p className={styles.muted}>
            These update automatically when you publish. Submit the sitemap once in Google Search Console and Bing Webmaster Tools; after that, new
            pages are picked up on their own.
          </p>
          <ul role="list" className={styles.quick}>
            <li><a href="/sitemap.xml" target="_blank" rel="noopener">Sitemap</a> <code>{site}/sitemap.xml</code></li>
            <li><a href="/robots.txt" target="_blank" rel="noopener">robots.txt</a></li>
            <li><a href="/llms.txt" target="_blank" rel="noopener">llms.txt</a> (summary for AI assistants)</li>
            <li><a href="/blog/rss.xml" target="_blank" rel="noopener">Journal RSS feed</a></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
