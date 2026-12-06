import { Link } from 'react-router-dom';
import { ContentImage } from '../media/RemoteImage';
import type { PostSummary } from '../../content';
import styles from './PostCard.module.css';

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
export const formatDate = (iso: string | null) => (iso ? dateFmt.format(new Date(iso)) : '');

/** Journal entry in a listing: whole card is one link (via the title), cover in a soft arch. */
export default function PostCard({ post, headingLevel = 2, large = false }: { post: PostSummary; headingLevel?: 2 | 3; large?: boolean }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={[styles.card, large && styles.large].filter(Boolean).join(' ')} data-reveal="fade">
      <div className={styles.cover}>
        <ContentImage url={post.coverUrl} alt={post.coverAlt} slot="approach" ratio={large ? 4 / 3 : 5 / 4} sizes={large ? '(min-width: 1024px) 50vw, 92vw' : '(min-width: 1024px) 30vw, 92vw'} />
      </div>
      <div className={styles.body}>
        <p className={styles.meta}>
          <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
          <span aria-hidden="true" className={styles.dot} />
          <span>{post.readingMinutes} min read</span>
        </p>
        <H className={styles.title}>
          <Link to={`/blog/${post.slug}`} className={styles.link}>
            {post.title}
          </Link>
        </H>
        {post.excerpt ? <p className={styles.excerpt}>{post.excerpt}</p> : null}
        {post.tags.length ? (
          <ul role="list" className={styles.tags} aria-label="Topics">
            {post.tags.slice(0, 3).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
