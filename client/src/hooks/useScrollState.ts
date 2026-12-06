import { useSyncExternalStore } from 'react';

export type ScrollState = { scrolled: boolean; hidden: boolean; pastHero: boolean };

/**
 * Header/floating-bar state from the scroll position: solid after SOLID_AT, hidden while scrolling
 * down past HIDE_AT. One shared passive listener for the whole app. It reads scrollY inside the
 * scroll event (before animation frames write styles), so it never forces a synchronous layout,
 * and components re-render only when one of the three flags actually changes.
 */
const SOLID_AT = 80;
const HIDE_AT = 480;
const INITIAL: ScrollState = { scrolled: false, hidden: false, pastHero: false };

let state: ScrollState = INITIAL;
let last = 0;
let viewport = 0;
const subscribers = new Set<() => void>();

function compute() {
  const y = window.scrollY;
  const down = y > last + 4;
  const up = y < last - 4;
  last = y;
  const next: ScrollState = {
    scrolled: y > SOLID_AT,
    hidden: y > HIDE_AT ? (down ? true : up ? false : state.hidden) : false,
    pastHero: y > viewport * 0.7,
  };
  if (next.scrolled !== state.scrolled || next.hidden !== state.hidden || next.pastHero !== state.pastHero) {
    state = next;
    subscribers.forEach((fn) => fn());
  }
}

const onResize = () => {
  viewport = window.innerHeight;
  compute();
};

function subscribe(fn: () => void) {
  subscribers.add(fn);
  if (subscribers.size === 1) {
    viewport = window.innerHeight;
    last = window.scrollY;
    compute();
    window.addEventListener('scroll', compute, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
  }
  return () => {
    subscribers.delete(fn);
    if (!subscribers.size) {
      window.removeEventListener('scroll', compute);
      window.removeEventListener('resize', onResize);
    }
  };
}

export function useScrollState(): ScrollState {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL);
}
