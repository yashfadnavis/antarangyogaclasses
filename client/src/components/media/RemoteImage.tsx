import type { CSSProperties } from 'react';
import Picture from './Picture';
import styles from './Picture.module.css';

const WIDTHS = [480, 800, 1200, 1800];

/**
 * Images uploaded through the admin (Vercel Blob). In production they are resized and converted
 * to AVIF/WebP on the fly by Vercel Image Optimization (/_vercel/image, configured in vercel.json).
 */
export function optimised(src: string, w: number) {
  if (!import.meta.env.PROD || src.startsWith('/images/')) return src;
  return `/_vercel/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}

type Props = { src: string; alt: string; ratio?: number; sizes?: string; priority?: boolean; className?: string; fill?: boolean };

export default function RemoteImage({ src, alt, ratio = 4 / 5, sizes = '100vw', priority = false, className, fill = false }: Props) {
  const style = (fill ? {} : { aspectRatio: String(ratio) }) as CSSProperties;
  const srcSet = import.meta.env.PROD ? WIDTHS.map((w) => `${optimised(src, w)} ${w}w`).join(', ') : undefined;
  return (
    <div className={[styles.frame, fill && styles.fill, styles['tone-sand'], className].filter(Boolean).join(' ')} style={style}>
      <img
        src={optimised(src, 1200)}
        srcSet={srcSet}
        sizes={srcSet ? sizes : undefined}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
}

/** Uploaded image when present, otherwise the registered slot (interim photo or branded placeholder). */
export function ContentImage({ url, alt, slot, ...rest }: Omit<Props, 'src' | 'alt'> & { url?: string | null; alt?: string; slot: string }) {
  return url ? <RemoteImage src={url} alt={alt ?? ''} {...rest} /> : <Picture slot={slot} alt={alt || undefined} sizes={rest.sizes} priority={rest.priority} className={rest.className} ratio={rest.ratio} fill={rest.fill} />;
}
