import type { RefObject } from 'react';
import { gsap, motion, motionDisabled, ScrollTrigger, useGSAP } from './gsap';

/**
 * One restrained reveal system per page scope. Mark elements with:
 *   data-reveal="lines"  → children `.line > span` rise out of a mask (headings)
 *   data-reveal="image"  → frame unclips upward, image settles from a slight scale
 *   data-reveal="fade"   → short fade for supporting copy
 *   data-parallax="8"    → gentle scrubbed yPercent drift on an image (images only)
 * Every reveal plays once. With reduced motion everything is simply visible.
 */
export function useScrollReveal(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const targets = root.querySelectorAll<HTMLElement>('[data-reveal]');

      if (motionDisabled()) {
        gsap.set(targets, { autoAlpha: 1 });
        return;
      }

      targets.forEach((el) => {
        const kind = el.dataset.reveal;
        const trigger = { trigger: el, start: 'top 86%', once: true };
        gsap.set(el, { autoAlpha: 1 });

        if (kind === 'lines') {
          const inner = el.querySelectorAll('.line > span');
          gsap.from(inner, { yPercent: 108, duration: motion.dur.text, stagger: 0.08, ease: motion.ease.reveal, scrollTrigger: trigger });
        } else if (kind === 'image') {
          const img = el.querySelector('img, [data-placeholder]');
          const tl = gsap.timeline({ scrollTrigger: trigger });
          tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: motion.dur.reveal, ease: 'expo.inOut' });
          if (img) tl.from(img, { scale: 1.14, duration: 1.6, ease: motion.ease.soft }, 0);
          tl.set(el, { clearProps: 'clipPath' });
        } else {
          gsap.from(el, { autoAlpha: 0, y: 14, duration: 0.8, ease: motion.ease.soft, scrollTrigger: trigger });
        }
      });

      root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const amount = Number(el.dataset.parallax) || 8;
        gsap.fromTo(
          el,
          { yPercent: -amount / 2 },
          { yPercent: amount / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
        );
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
