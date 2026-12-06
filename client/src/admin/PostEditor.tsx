import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { api, ApiError } from './api';
import MarkdownEditor from './MarkdownEditor';
import { Field, ImageField, SeoPanel } from './fields';
import styles from './admin.module.css';

type Post = {
  title: string;
  slug: string;
  excerpt: string;
  bodyMd: string;
  coverUrl: string | null;
  coverAlt: string;
  tags: string[];
  author: string;
  seoTitle: string;
  seoDescription: string;
  status: 'draft' | 'published';
  publishedAt?: string | null;
};

const EMPTY: Post = { title: '', slug: '', excerpt: '', bodyMd: '', coverUrl: null, coverAlt: '', tags: [], author: '', seoTitle: '', seoDescription: '', status: 'draft' };

const toSlug = (s: string) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export default function PostEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(isNew ? EMPTY : null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api<{ post: Post & { seoDescriptionCustom: string } }>(`/api/admin/posts?id=${id}`)
      .then(({ post: p }) => setPost({ ...EMPTY, ...p, author: p.author ?? '', seoTitle: p.seoTitle ?? '', seoDescription: p.seoDescriptionCustom }))
      .catch((e: Error) => setMessage({ kind: 'error', text: e.message }));
  }, [id, isNew]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  if (!post) return <div className={styles.page} aria-busy="true">{message ? <p className={styles.formError}>{message.text}</p> : null}</div>;

  const set = <K extends keyof Post>(k: K, v: Post[K]) => {
    setDirty(true);
    setPost((p) => {
      const next = { ...p!, [k]: v };
      if (k === 'title' && !slugTouched) next.slug = toSlug(String(v));
      return next;
    });
  };

  async function save(status: Post['status'], e?: FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const body = { ...post!, status, slug: post!.slug || undefined, publishedAt: undefined };
      const r = isNew
        ? await api<{ id: string; slug: string }>('/api/admin/posts', { method: 'POST', json: body })
        : await api<{ id: string; slug: string }>(`/api/admin/posts?id=${id}`, { method: 'PUT', json: body });
      setPost((p) => ({ ...p!, status, slug: r.slug }));
      setDirty(false);
      setMessage({ kind: 'ok', text: status === 'published' ? 'Published. The page, sitemap and feeds update within a minute.' : 'Draft saved. It is not visible on the website.' });
      if (isNew) navigate(`/admin/journal/${r.id}`, { replace: true });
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
    if (!window.confirm('Delete this article permanently? Its page will stop existing.')) return;
    await api(`/api/admin/posts?id=${id}`, { method: 'DELETE' });
    navigate('/admin/journal');
  }

  const live = post.status === 'published';

  return (
    <form className={styles.page} onSubmit={(e) => save(post.status, e)} noValidate>
      <header className={styles.pageHead}>
        <div>
          <Link to="/admin/journal" className={styles.back}><ArrowLeft aria-hidden="true" /> Journal</Link>
          <h1 className={styles.h1}>{isNew ? 'New article' : post.title || 'Untitled'}</h1>
        </div>
        <div className={styles.headActions}>
          {live && !isNew ? (
            <a href={`/blog/${post.slug}`} target="_blank" rel="noopener" className={styles.ghostBtn}>
              <ExternalLink aria-hidden="true" /> View live<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ) : null}
          <span className={styles.badge} data-status={post.status}>{live ? 'Published' : 'Draft'}</span>
        </div>
      </header>

      {message ? <p className={message.kind === 'ok' ? styles.formOk : styles.formError} role={message.kind === 'ok' ? 'status' : 'alert'}>{message.text}</p> : null}

      <div className={styles.editorGrid}>
        <div className={styles.editorMain}>
          <Field label="Title" error={errors.title} count={{ value: post.title.length, max: 100 }}>
            <input value={post.title} maxLength={160} onChange={(e) => set('title', e.target.value)} required />
          </Field>
          <Field label="Page address" hint="Short, lowercase words. Changing it after publishing breaks old links." error={errors.slug}>
            <div className={styles.slugInput}>
              <span>/blog/</span>
              <input
                value={post.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set('slug', toSlug(e.target.value));
                }}
              />
            </div>
          </Field>
          <Field label="Summary" hint="Shown in article listings and used as the search description if you don't write one." error={errors.excerpt} count={{ value: post.excerpt.length, max: 300 }}>
            <textarea rows={3} maxLength={400} value={post.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
          </Field>
          <MarkdownEditor id="post-body" label="Article" value={post.bodyMd} onChange={(v) => set('bodyMd', v)} error={errors.bodyMd} hint="Use headings to break the article into sections. Search engines and AI assistants use them to understand the page." />
        </div>

        <aside className={styles.editorSide}>
          <section className={styles.panel} aria-labelledby="publish-title">
            <h2 id="publish-title" className={styles.h2}>Publish</h2>
            <div className={styles.publishActions}>
              <button type="button" className={styles.primaryBtn} disabled={busy} onClick={() => save('published')}>
                {busy ? 'Saving…' : live ? 'Update' : 'Publish'}
              </button>
              <button type="button" className={styles.ghostBtn} disabled={busy} onClick={() => save('draft')}>
                {live ? 'Unpublish (make draft)' : 'Save draft'}
              </button>
            </div>
            {!isNew ? <button type="button" className={styles.dangerLink} onClick={remove}>Delete article</button> : null}
          </section>

          <section className={styles.panel} aria-labelledby="details-title">
            <h2 id="details-title" className={styles.h2}>Details</h2>
            <ImageField label="Cover image" url={post.coverUrl} alt={post.coverAlt} onChange={(url, alt) => { set('coverUrl', url); set('coverAlt', alt); }} error={errors.coverUrl} />
            <Field label="Topics" hint="Comma-separated, e.g. breath, beginners" error={errors.tags}>
              <input value={post.tags.join(', ')} onChange={(e) => set('tags', e.target.value.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 12))} />
            </Field>
            <Field label="Author (optional)" error={errors.author}>
              <input value={post.author} maxLength={120} onChange={(e) => set('author', e.target.value)} />
            </Field>
          </section>

          <SeoPanel
            path={`/blog/${post.slug || 'your-article'}`}
            title={post.seoTitle}
            description={post.seoDescription}
            fallbackTitle={post.title || 'Article title'}
            fallbackDescription={post.excerpt}
            onTitle={(v) => set('seoTitle', v)}
            onDescription={(v) => set('seoDescription', v)}
            errors={errors}
          />
        </aside>
      </div>
    </form>
  );
}
