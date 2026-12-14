import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Picture from '../components/media/Picture';
import FinalCta from '../components/sections/FinalCta';
import ClassVideos from '../components/sections/ClassVideos';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { gallery } from '../content';
import { GALLERY_GROUPS } from '../content/collections';
import { getImage } from '../content/images';
import { useSeo } from '../lib/seo';
import styles from './Gallery.module.css';

export default function Gallery() {
  useSeo({
    title: 'Gallery: Yoga Classes in Bhopal',
    path: '/gallery',
    description: 'Photos and videos from our yoga classes in Bhopal: the Gautam Nagar studio, personal trainer sessions at home, park and rooftop classes, online classes and kids yoga.',
  });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [group, setGroup] = useState<string>('all');
  const items = useMemo(() => (group === 'all' ? gallery : gallery.filter((g) => g.group === group)), [group]);

  const open = (i: number, btn: HTMLButtonElement) => {
    opener.current = btn;
    setIndex(i);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onClose = () => {
      setIndex(null);
      opener.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    el.addEventListener('close', onClose);
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('close', onClose);
      el.removeEventListener('keydown', onKey);
    };
  }, [step]);

  const current = index !== null ? items[index] : null;
  const currentImg = current ? getImage(current.image.slot) : null;

  return (
    <div ref={scope}>
      <PageHeader
        title={['Moments of', 'practice.']}
        crumbs={[{ to: '/gallery', label: 'Gallery' }]}
        intro="Real photos from our classes in Bhopal: the studio, home sessions with a personal trainer, park and rooftop classes, online classes and our youngest students."
      />
      <section className="section surface-ivory" style={{ paddingTop: 0 }} aria-label="Photographs">
        <div className="container">
          <div className={styles.filters} role="group" aria-label="Filter photos">
            {[{ id: 'all', label: 'All photos' }, ...GALLERY_GROUPS].map((f) => {
              const count = f.id === 'all' ? gallery.length : gallery.filter((g) => g.group === f.id).length;
              if (!count) return null;
              return (
                <button key={f.id} type="button" aria-pressed={group === f.id} onClick={() => setGroup(f.id)}>
                  {f.label} <span className="t-num">{count}</span>
                </button>
              );
            })}
          </div>
          <ul role="list" className={styles.grid}>
            {items.map((g, i) => {
              const img = getImage(g.image.slot);
              return (
                <li key={g.id} className={styles[g.layout ?? 'square']} data-reveal="image">
                  <button type="button" className={styles.thumb} onClick={(e) => open(i, e.currentTarget)}>
                    <Picture slot={g.image.slot} fill sizes={g.layout === 'wide' ? '(min-width: 900px) 50vw, 100vw' : '(min-width: 900px) 25vw, 50vw'} />
                    <span className="visually-hidden">Open larger: {img.alt}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <dialog ref={dialog} className={styles.dialog} aria-label="Photo viewer" onClick={(e) => e.target === dialog.current && close()}>
        {current && currentImg ? (
          <div className={styles.viewer}>
            <div className={styles.stage}>
              <Picture key={current.id} slot={current.image.slot} sizes="90vw" className={styles.full} />
            </div>
            <p className={styles.caption}>
              <span>{current.caption ?? currentImg.alt}</span>
              <span className="t-num">
                {index! + 1} / {items.length}
              </span>
            </p>
            <button type="button" className={`${styles.ctrl} ${styles.prev}`} onClick={() => step(-1)}>
              <ChevronLeft aria-hidden="true" />
              <span className="visually-hidden">Previous photo</span>
            </button>
            <button type="button" className={`${styles.ctrl} ${styles.next}`} onClick={() => step(1)}>
              <ChevronRight aria-hidden="true" />
              <span className="visually-hidden">Next photo</span>
            </button>
            <button type="button" className={`${styles.ctrl} ${styles.close}`} onClick={close} autoFocus>
              <X aria-hidden="true" />
              <span className="visually-hidden">Close</span>
            </button>
          </div>
        ) : null}
      </dialog>
      <ClassVideos title={['Watch our', 'classes']} />
      <FinalCta />
    </div>
  );
}
