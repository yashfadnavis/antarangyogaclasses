import type { RefObject } from 'react';
import { gsap, motion, motionDisabled, ScrollTrigger, useGSAP } from './gsap';

/**
 * One restrained reveal system per page scope. Mark elements with:
 *   data-reveal="lines"  → children `.line > span` rise out of a mask (headings)
 *   data-reveal="image"  → frame rises and fades in (compositor-only), image settles from a slight scale
 *   data-reveal="fade"   → short fade for supporting copy
 * Every reveal plays once. With reduced motion everything is simply visible.
 */
export function useScrollReveal(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const targets = root.querySelectorAll<HTMLElement>('[data-reveal]');

      if (motionDisabled()) {
        gsap.set(targets, { opacity: 1 });
        return;
      }

      targets.forEach((el) => {
        const kind = el.dataset.reveal;
        const trigger = { trigger: el, start: 'top 86%', once: true };
        gsap.set(el, { opacity: 1 });

        if (kind === 'lines') {
          const inner = el.querySelectorAll('.line > span');
          gsap.from(inner, { yPercent: 108, duration: motion.dur.text, stagger: 0.08, ease: motion.ease.reveal, scrollTrigger: trigger });
        } else if (kind === 'image') {
          // Compositor-only (opacity + transform): animating clip-path repainted the image on every
          // scroll frame and made scrolling stutter. Shaped frames (arch/ellipse clip-path) move as a
          // whole; the image inside only settles from a slight scale when its frame is a plain box.
          const img = el.querySelector('img, [data-placeholder]');
          const shaped = getComputedStyle(el).clipPath !== 'none' || el.querySelector('[style*="clip-path"], [class*="arch"]');
          const tl = gsap.timeline({ scrollTrigger: trigger });
          tl.from(el, { opacity: 0, y: 32, duration: 1.1, ease: motion.ease.soft });
          if (img && !shaped) tl.from(img, { scale: 1.08, duration: 1.4, ease: motion.ease.soft }, 0);
        } else {
          gsap.from(el, { opacity: 0, y: 14, duration: 0.8, ease: motion.ease.soft, scrollTrigger: trigger });
        }
      });

      // Fonts and images can shift layout after first paint; recalculate once they settle.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener('load', refresh, { once: true });
      return () => window.removeEventListener('load', refresh);
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  );
}
