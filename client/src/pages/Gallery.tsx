import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Picture from '../components/media/Picture';
import FinalCta from '../components/sections/FinalCta';
import { useScrollReveal } from '../components/motion/useScrollReveal';
import { gallery } from '../content';
import { getImage } from '../content/images';
import { useSeo } from '../lib/seo';
import styles from './Gallery.module.css';

export default function Gallery() {
  useSeo({ title: 'Gallery', path: '/gallery', description: 'Moments of practice, stillness and the spaces we practise in at Antarang Yoga Classes.' });
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const anyOwned = gallery.some((g) => getImage(g.image.slot).owned);
  const anyReal = gallery.some((g) => getImage(g.image.slot).src);

  const open = (i: number, btn: HTMLButtonElement) => {
    opener.current = btn;
    setIndex(i);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + gallery.length) % gallery.length)), []);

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

  const current = index !== null ? gallery[index] : null;
  const currentImg = current ? getImage(current.image.slot) : null;

  return (
    <div ref={scope}>
      <PageHeader
        title={['Moments of', 'practice.']}
        crumbs={[{ to: '/gallery', label: 'Gallery' }]}
        intro={
          anyReal && !anyOwned
            ? 'Moments of practice and stillness. Photographs of our own studio and classes will be added soon.'
            : 'Moments of practice, stillness and the spaces we practise in.'
        }
      />
      <section className="section surface-ivory" style={{ paddingTop: 0 }} aria-label="Photographs">
        <div className="container">
          <ul role="list" className={styles.grid}>
            {gallery.map((g, i) => {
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
                {index! + 1} / {gallery.length}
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
      <FinalCta />
    </div>
  );
}
