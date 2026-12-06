import Lines from '../motion/Lines';
import PostCard from '../blog/PostCard';
import { ButtonLink } from '../common/Button';
import { usePosts } from '../../content';
import styles from './JournalPreview.module.css';

/** Latest journal posts. Renders nothing until at least one post is published. */
export default function JournalPreview() {
  const posts = (usePosts() ?? []).slice(0, 3);
  if (!posts.length) return null;
  return (
    <section className="section surface-ivory" aria-labelledby="journal-title">
      <div className="container">
        <div className={styles.head}>
          <Lines id="journal-title" className="t-h2" lines={['From the journal.']} />
          <ButtonLink to="/blog" variant="text">
            All articles
          </ButtonLink>
        </div>
        <div className={styles.grid}>
          {posts.map((p) => (
            <PostCard key={p.id} post={p} headingLevel={3} />
          ))}
        </div>
      </div>
    </section>
  );
}
