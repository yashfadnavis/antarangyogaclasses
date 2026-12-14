import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import Lines from '../motion/Lines';
import { motionDisabled } from '../motion/gsap';
import styles from './HomeExtras.module.css';

/** Short, silent clips cut from the owner's own class videos (client/public/video). */
export const CLASS_VIDEOS = [
  { src: '/video/studio-flow', caption: 'Sun salutation flow in the studio' },
  { src: '/video/home-seniors-stretch', caption: 'Overhead stretches with a personal trainer at home' },
  { src: '/video/studio-balance', caption: 'Tree pose balance practice in the studio' },
  { src: '/video/home-seated-session', caption: 'Seated session for seniors at home' },
];

function Clip({ src, caption }: { src: string; caption: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);

  // Plays while on screen (unless the visitor prefers reduced motion or paused it); loads nothing until then.
  useEffect(() => {
    const v = ref.current;
    if (!v || motionDisabled()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !userPaused.current) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <figure className={styles.clip}>
      <div className={styles.clipFrame}>
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          poster={`${src}.jpg`}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          aria-label={caption}
        >
          <source src={`${src}.mp4`} type="video/mp4" />
        </video>
        <button type="button" className={styles.clipBtn} onClick={toggle} aria-pressed={playing}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          <span className="visually-hidden">
            {playing ? 'Pause' : 'Play'} video: {caption}
          </span>
        </button>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function ClassVideos({ title = ['See a class', 'in action'] }: { title?: string[] }) {
  return (
    <section className={`section surface-deep ${styles.section}`} data-surface="dark" aria-labelledby="videos-title">
      <div className="container">
        <div className={styles.head}>
          <p className={`${styles.eyebrow} ${styles.eyebrowLight}`} data-reveal="fade">
            Real sessions · Filmed in Bhopal
          </p>
          <Lines as="h2" id="videos-title" className="t-h2" lines={title} />
          <p className={`t-body ${styles.introLight}`} data-reveal="fade">
            Short clips from our studio and home sessions. Every class is guided step by step, at a pace that suits the student.
          </p>
        </div>
        <div className={styles.clips}>
          {CLASS_VIDEOS.map((v) => (
            <Clip key={v.src} {...v} />
          ))}
        </div>
      </div>
    </section>
  );
}
