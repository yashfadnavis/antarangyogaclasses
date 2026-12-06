import { useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import PostCard from '../components/blog/PostCard';
import { PendingNotice } from '../components/common/Notices';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { usePosts } from '../content';
import { SITE_NAME, SITE_URL, useSeo } from '../lib/seo';
import styles from './Blog.module.css';

export default function Blog() {
  const posts = usePosts();
  const [params, setParams] = useSearchParams();
  const tag = params.get('tag') ?? undefined;
  const all = useMemo(() => posts ?? [], [posts]);
  const tags = useMemo(() => [...new Set(all.flatMap((p) => p.tags))].sort(), [all]);
  const list = tag ? all.filter((p) => p.tags.includes(tag)) : all;

  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: `${SITE_NAME} Journal`,
      ...(SITE_URL ? { url: `${SITE_URL}/blog` } : {}),
      blogPost: all.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, datePublished: p.publishedAt })),
    }),
    [all],
  );
  useSeo({
    title: tag ? `Journal: ${tag}` : 'Journal',
    path: tag ? `/blog?tag=${encodeURIComponent(tag)}` : '/blog',
    description: 'Articles on yoga practice, breath, meditation and building a practice you can keep, from Antarang Yoga Classes.',
    jsonLd,
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope, [tag, all.length]);
  const [first, ...rest] = list;

  return (
    <div ref={scope}>
      <PageHeader
        title={['The journal.']}
        crumbs={[{ to: '/blog', label: 'Journal' }]}
        intro="Notes on practice: breath, posture, rest, and the small habits that keep you coming back to the mat."
      />
      <section className="section surface-ivory" style={{ paddingTop: 0 }} aria-label="Articles">
        <div className="container">
          {tags.length > 1 ? (
            <div className={styles.filters} role="group" aria-label="Filter by topic">
              <button type="button" aria-pressed={!tag} onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>
                All
              </button>
              {tags.map((t) => (
                <button key={t} type="button" aria-pressed={tag === t} onClick={() => setParams({ tag: t }, { replace: true, preventScrollReset: true })}>
                  {t}
                </button>
              ))}
            </div>
          ) : null}

          {posts === null ? (
            <div className={styles.loading} aria-busy="true" />
          ) : list.length ? (
            <>
              <PostCard post={first} large />
              {rest.length ? (
                <div className={styles.grid}>
                  {rest.map((p) => (
                    <PostCard key={p.id} post={p} />
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <PendingNotice title="The first articles are on their way.">
              In the meantime, ask us anything about starting or deepening your practice.
            </PendingNotice>
          )}
          {list.length ? (
            <p className={styles.feed}>
              <a href="/blog/rss.xml">Subscribe via RSS</a>
            </p>
          ) : null}
        </div>
      </section>
      <FinalCta />
    </div>
  );
}
