// Reads the INPUT colours from client/src/styles/theme.css so non-CSS files (favicon, <meta theme-color>,
// enquiry email, og-image) follow the same single source of truth. Derived shades use the same
// oklab mixing as the CSS `color-mix(in oklab, …)` in theme.css.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const THEME = fileURLToPath(new URL('../client/src/styles/theme.css', import.meta.url));

export function readInputs(css = readFileSync(THEME, 'utf8')) {
  const out = {};
  for (const m of css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]] = m[2].toLowerCase();
  for (const k of ['brand', 'accent', 'paper', 'ink-base', 'ink-soft', 'pure']) {
    if (!out[k]) throw new Error(`theme.css: input --${k} must be a 6-digit hex colour`);
  }
  return out;
}

const s2l = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const l2s = (c) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)));
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

function toLab(hex) {
  const [r, g, b] = hexRgb(hex).map(s2l);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromLab([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return '#' + rgb.map((c) => l2s(c).toString(16).padStart(2, '0')).join('');
}
/** Same as CSS color-mix(in oklab, a p, b). */
export function mix(a, b, p) {
  const A = toLab(a), B = toLab(b);
  return fromLab(A.map((v, i) => v * p + B[i] * (1 - p)));
}

/** Resolved colours for files that cannot read CSS variables. Keep in step with section 2 of theme.css. */
export function readTheme() {
  const i = readInputs();
  return {
    brand: i.brand,
    brandInk: mix(i.brand, '#000000', 0.8),
    brandDeep: mix(i.brand, '#000000', 0.7),
    brandLight: mix(i.brand, i.pure, 0.55),
    accentGlow: mix(i.accent, i.pure, 0.55),
    paper: i.paper,
    ink: i['ink-base'],
    inkSoft: i['ink-soft'],
    onBrand: i.pure,
  };
}
