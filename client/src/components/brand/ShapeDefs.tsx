/**
 * Shared clip paths, rendered once in the layout.
 * - #arch: jharokha (pointed Mughal) arch, the signature image frame.
 * - #ellipse: online / portrait frame.
 * objectBoundingBox units let one definition fit any element size.
 */
export default function ShapeDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        <clipPath id="arch" clipPathUnits="objectBoundingBox">
          <path d="M0 1 V0.34 C0 0.2 0.12 0.11 0.3 0.065 C0.4 0.04 0.47 0.02 0.5 0 C0.53 0.02 0.6 0.04 0.7 0.065 C0.88 0.11 1 0.2 1 0.34 V1 Z" />
        </clipPath>
        <clipPath id="arch-soft" clipPathUnits="objectBoundingBox">
          <path d="M0 1 V0.42 C0 0.19 0.22 0 0.5 0 C0.78 0 1 0.19 1 0.42 V1 Z" />
        </clipPath>
        <clipPath id="ellipse" clipPathUnits="objectBoundingBox">
          <ellipse cx="0.5" cy="0.5" rx="0.5" ry="0.5" />
        </clipPath>
      </defs>
    </svg>
  );
}
