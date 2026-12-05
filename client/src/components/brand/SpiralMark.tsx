import spiral from '../../assets/brand/antarang-spiral.svg?raw';

/** The spiral "a" from the Antarang logo: a figure turned inward. Decorative; colour via currentColor. */
export default function SpiralMark({ className }: { className?: string }) {
  return <span className={className} aria-hidden="true" style={{ display: 'block' }} dangerouslySetInnerHTML={{ __html: spiral }} />;
}
