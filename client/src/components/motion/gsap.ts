import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

gsap.defaults({ ease: 'expo.out', duration: 1.1 });

export const motion = {
  ease: { reveal: 'expo.out', soft: 'power3.out', inout: 'power2.inOut' },
  dur: { micro: 0.25, text: 0.95, reveal: 1.3 },
} as const;

/** True when the visitor prefers reduced motion or JS motion is otherwise disabled. */
export function motionDisabled(): boolean {
  if (typeof window === 'undefined') return true;
  return !document.documentElement.classList.contains('js-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export { gsap, ScrollTrigger, useGSAP };
