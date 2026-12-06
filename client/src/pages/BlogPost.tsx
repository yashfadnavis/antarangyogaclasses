import { useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Lines from '../components/motion/Lines';
import { ContentImage } from '../components/media/RemoteImage';
import PostCard, { formatDate } from '../components/blog/PostCard';
import FinalCta from '../components/sections/FinalCta';
import NotFound from './NotFound';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { usePost, usePosts, type Post } from '../content';
import { breadcrumbJsonLd, SITE_NAME, SITE_URL, useSeo } from '../lib/seo';
import styles from './BlogPost.module.css';

export default function BlogPost() {
  const { slug } = useParams();
  const post = usePost(slug);
  if (post === undefined) return <div className={styles.loading} aria-busy="true" />;
  if (post === null) return <NotFound />;
  return <Article key={post.slug} post={post} />;
}

function Article({ post }: { post: Post }) {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const path = `/blog/${post.slug}`;
  const others = (usePosts() ?? []).filter((p) => p.slug !== post.slug);
  const related = [...others.filter((p) => p.tags.some((t) => post.tags.includes(t))), ...others].filter((p, i, a) => a.findIndex((x) => x.slug === p.slug) === i).slice(0, 2);

  const jsonLd = useMemo(
    () => [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Journal', path: '/blog' },
        { name: post.title, path },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.seoDescription || post.excerpt,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        ...(post.coverUrl ? { image: [post.coverUrl] } : {}),
        author: post.author ? { '@type': 'Person', name: post.author } : { '@type': 'Organization', name: SITE_NAME },
        publisher: { '@type': 'Organization', name: SITE_NAME, ...(SITE_URL ? { logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.svg` } } : {}) },
        ...(SITE_URL ? { mainEntityOfPage: `${SITE_URL}${path}` } : {}),
        keywords: post.tags.join(', '),
        wordCount: undefined,
      },
    ],
    [post, path],
  );
  useSeo({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path,
    jsonLd,
    type: 'article',
    image: post.coverUrl ?? undefined,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  });

  return (
    <div ref={scope}>
      <article className={styles.article} aria-labelledby="post-title">
        <header className={`surface-sand grain ${styles.head}`}>
          <div className={`container ${styles.headGrid}`}>
            <div className={styles.headCopy}>
              <nav aria-label="Breadcrumb" className={styles.crumbs}>
                <Link to="/blog">Journal</Link>
              </nav>
              <Lines as="h1" id="post-title" className={`t-h1 ${styles.title}`} lines={[post.title]} reveal={false} />
              <p className={styles.meta}>
                {post.author ? <span>{post.author}</span> : null}
                <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
                <span>{post.readingMinutes} min read</span>
              </p>
              {post.excerpt ? <p className={`t-lead ${styles.lead}`}>{post.excerpt}</p> : null}
            </div>
            {post.coverUrl ? (
              <div className={styles.cover}>
                <ContentImage url={post.coverUrl} alt={post.coverAlt} slot="approach" priority ratio={4 / 5} sizes="(min-width: 1024px) 34vw, 90vw" />
              </div>
            ) : null}
          </div>
        </header>

        <div className="section surface-ivory">
          <div className={`container ${styles.bodyWrap}`}>
            <div className="rich-text" dangerouslySetInnerHTML={{ __html: post.bodyHtml }} />
            {post.tags.length ? (
              <ul role="list" className={styles.tags} aria-label="Topics">
                {post.tags.map((t) => (
                  <li key={t}>
                    <Link to={`/blog?tag=${encodeURIComponent(t)}`}>{t}</Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </article>

      {related.length ? (
        <section className="section surface-ivory" aria-labelledby="related-title" style={{ paddingTop: 0 }}>
          <div className="container">
            <h2 id="related-title" className={styles.relatedTitle}>
              Keep reading
            </h2>
            <div className={styles.related}>
              {related.map((p) => (
                <PostCard key={p.slug} post={p} headingLevel={3} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <FinalCta />
    </div>
  );
}
