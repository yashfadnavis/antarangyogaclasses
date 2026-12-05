import { forwardRef, useMemo } from 'react';

type Props = {
  /** Number of turns from the outside edge to the centre. */
  turns?: number;
  className?: string;
  strokeWidth?: number;
  /** Rotation of the outer start point, in degrees. */
  rotate?: number;
};

/**
 * A hand-weighted spiral line that winds inward, echoing the spiral "a" of the logo.
 * Drawn as a single path so it can be revealed with stroke-dashoffset (see motion/SpiralDraw).
 */
const SpiralLine = forwardRef<SVGPathElement, Props>(function SpiralLine(
  { turns = 3.25, className, strokeWidth = 1.25, rotate = 0 },
  ref,
) {
  const d = useMemo(() => {
    const steps = Math.round(turns * 72);
    const cx = 100;
    const cy = 100;
    const outer = 96;
    const inner = 6;
    const start = (rotate * Math.PI) / 180;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Ease the radius so the outer loops are wide and the centre tightens, like the logo.
      const r = inner + (outer - inner) * Math.pow(1 - t, 1.15);
      const a = start + t * turns * Math.PI * 2;
      // Slight ellipse for an organic, hand-drawn feel.
      const x = cx + r * Math.cos(a) * 1.04;
      const y = cy + r * Math.sin(a) * 0.96;
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    return pts.join(' ');
  }, [turns, rotate]);

  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" aria-hidden="true" focusable="false">
      <path
        ref={ref}
        d={d}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
      />
    </svg>
  );
});

export default SpiralLine;
