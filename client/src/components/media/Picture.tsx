import { useState, type CSSProperties } from 'react';
import { getImage, IMAGE_WIDTHS } from '../../content/images';
import SpiralMark from '../brand/SpiralMark';
import styles from './Picture.module.css';

type Props = {
  slot: string;
  /** CSS sizes attribute; describe the rendered width at each breakpoint. */
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Override the registry crop ratio. */
  ratio?: number;
  /** Fill the parent instead of reserving its own aspect ratio. */
  fill?: boolean;
  alt?: string;
};

export default function Picture({ slot, sizes = '100vw', priority = false, className, ratio, fill = false, alt }: Props) {
  const img = getImage(slot);
  const [failed, setFailed] = useState(false);
  const r = ratio ?? img.ratio;
  const style = (fill ? {} : { aspectRatio: String(r) }) as CSSProperties;
  const cls = [styles.frame, fill && styles.fill, styles[`tone-${img.tone ?? 'sand'}`], className].filter(Boolean).join(' ');
  const label = alt ?? img.alt;

  if (!img.src || failed) {
    return (
      <div className={cls} style={style} data-placeholder="true" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
        <SpiralMark className={styles.mark} />
      </div>
    );
  }

  const widths = IMAGE_WIDTHS.filter((w) => w <= (img.maxWidth ?? 1800));
  const set = (ext: string) => widths.map((w) => `${img.src}-${w}.${ext} ${w}w`).join(', ');
  const fallback = `${img.src}-${widths[Math.min(1, widths.length - 1)]}.jpg`;

  return (
    <div className={cls} style={style}>
      <picture>
        <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
        <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
        <img
          src={fallback}
          srcSet={set('jpg')}
          sizes={sizes}
          alt={label}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          style={{ objectPosition: img.focal ?? '50% 50%' }}
          onError={() => setFailed(true)}
        />
      </picture>
    </div>
  );
}
