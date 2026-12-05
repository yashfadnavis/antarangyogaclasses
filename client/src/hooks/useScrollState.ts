import { useEffect, useState } from 'react';

export type ScrollState = { scrolled: boolean; hidden: boolean; pastHero: boolean };

/** Header state from scroll position: solid after `solidAt`, hidden while scrolling down past `hideAt`. */
export function useScrollState(solidAt = 80, hideAt = 480): ScrollState {
  const [state, setState] = useState<ScrollState>({ scrolled: false, hidden: false, pastHero: false });

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const down = y > last + 4;
      const up = y < last - 4;
      setState((s) => {
        const next = {
          scrolled: y > solidAt,
          hidden: y > hideAt ? (down ? true : up ? false : s.hidden) : false,
          pastHero: y > window.innerHeight * 0.7,
        };
        return next.scrolled === s.scrolled && next.hidden === s.hidden && next.pastHero === s.pastHero ? s : next;
      });
      last = y;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [solidAt, hideAt]);

  return state;
}
