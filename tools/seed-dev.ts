/**
 * DEVELOPMENT ONLY: fills the local database with clearly flagged SAMPLE programs and one sample article,
 * so layouts can be reviewed before the owner adds real content in the admin panel.
 * Refuses to run against a remote (Turso) database.
 * Usage: npm run db:seed
 */
import { db, query, run } from '../api/_lib/db';
import { env } from '../api/_lib/env';
import { savePost, saveProgram } from '../api/_lib/content';

if (!env().TURSO_DATABASE_URL.startsWith('file:')) {
  console.error('Refusing to seed: TURSO_DATABASE_URL is not a local file database. Sample content must never reach production.');
  process.exit(1);
}

const programs = [
  {
    name: 'Foundations',
    summary: 'A slow, well-explained first step into yoga: posture, breath and rest.',
    bodyMd:
      'Foundations is for anyone starting out or returning after a long break. Each class takes a small number of postures and teaches them properly, with time to ask questions.\n\nYou will learn how to use your breath, how to adapt a pose to your body, and how to rest.',
    levels: ['beginner', 'returning'],
    durationMin: 60,
    formats: ['studio', 'online'],
    onlineFormats: ['live-group', 'on-demand'],
    approach: 'Slow pace, clear instruction, props for support, plenty of rest.',
    benefits: ['A safe starting point for a regular practice', 'Better awareness of posture and breath', 'Confidence to join other classes'],
    suitableFor: ['Complete beginners', 'People returning after a break', 'Anyone who prefers a gentle pace'],
    sortOrder: 1,
  },
  {
    name: 'Hatha',
    summary: 'Traditional postures held with steady breath, building strength and balance.',
    bodyMd: 'A classical practice that moves between standing, seated and balancing postures, held for several breaths.\n\nEach class closes with breathing practice and relaxation.',
    levels: ['beginner', 'intermediate'],
    durationMin: 75,
    formats: ['studio', 'online'],
    onlineFormats: ['live-group', 'live-1to1'],
    approach: 'Steady holds, alignment cues and breath awareness.',
    benefits: ['Builds strength and stability', 'Develops balance and focus', 'Encourages a calmer breath'],
    suitableFor: ['Students with a little experience', 'Beginners who enjoy a steady pace'],
    sortOrder: 2,
  },
  {
    name: 'Vinyasa Flow',
    slug: 'vinyasa',
    summary: 'Breath-led sequences that move continuously, for a stronger, warming practice.',
    bodyMd: 'Postures linked into flowing sequences, each movement on an inhale or an exhale.\n\nExpect to work hard and to finish with a long rest.',
    levels: ['intermediate', 'experienced'],
    durationMin: 60,
    formats: ['studio'],
    approach: 'Continuous movement synchronised with breath, with options to make it harder or easier.',
    benefits: ['Builds stamina and strength', 'Develops coordination', 'A focused, moving meditation'],
    suitableFor: ['Regular practitioners', 'Experienced students'],
    sortOrder: 3,
  },
  {
    name: 'Pranayama & Meditation',
    slug: 'pranayama-meditation',
    summary: 'Breathing techniques and guided stillness, practised seated or lying down.',
    bodyMd: 'A quiet class for learning traditional breathing practices and simple meditation techniques you can use every day.',
    levels: ['beginner', 'returning', 'intermediate', 'experienced'],
    durationMin: 45,
    formats: ['online'],
    onlineFormats: ['live-group', 'on-demand'],
    approach: 'Seated practice, clear guidance, no physical demands.',
    benefits: ['Tools to settle the mind', 'Greater awareness of breathing habits', 'A daily practice you can do anywhere'],
    suitableFor: ['All levels', 'Anyone who wants a quieter practice'],
    sortOrder: 4,
  },
  {
    name: 'One-to-one sessions',
    slug: 'private',
    summary: 'A practice built around you, in the studio or live online.',
    bodyMd: 'Private sessions focus on your goals, experience and any limitations, at a time that suits you.',
    levels: ['beginner', 'returning', 'intermediate', 'experienced'],
    durationMin: 60,
    formats: ['studio', 'online'],
    onlineFormats: ['live-1to1'],
    approach: 'Personal attention and a plan you can continue at home.',
    benefits: ['Fully personalised guidance', 'Flexible timing', 'Steady progress with feedback'],
    suitableFor: ['Anyone wanting individual attention', 'People with specific goals'],
    sortOrder: 5,
  },
];

const existing = await query<{ slug: string }>('SELECT slug FROM programs');
const have = new Set(existing.map((r) => r.slug));
for (const p of programs) {
  const slug = p.slug ?? p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (have.has(slug)) continue;
  const saved = await saveProgram({ ...p, status: 'published' });
  await run('UPDATE programs SET is_sample = 1 WHERE id = ?', [saved.id]);
  console.log(`sample program: /programs/${saved.slug}`);
}

const posts = await query<{ n: number }>('SELECT COUNT(*) AS n FROM posts');
if (!Number(posts[0].n)) {
  const saved = await savePost({
    title: 'Sample article: how to prepare for your first class',
    excerpt: 'Sample content for layout review. Replace it with a real article from the admin panel.',
    bodyMd:
      '## Before you arrive\n\nThis is **sample text** to preview the journal layout. Eat lightly beforehand, wear clothes you can move in, and bring water.\n\n## During class\n\nMove at your own pace. Rest whenever you need to.\n\n> The breath leads; the body follows.\n\n## Afterwards\n\nNotice how you feel. That is the beginning of a practice.',
    tags: ['beginners', 'sample'],
    status: 'published',
  });
  console.log(`sample article: /blog/${saved.slug}`);
}
db().close();
console.log('Local sample content ready. (Never seeded in production.)');
