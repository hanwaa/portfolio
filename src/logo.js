// Hanwa brand mark (nazi-HAN + WA-fi).
// Icon: an H whose crossbar is a "w" zigzag, on a 120 × 100 grid.
// Wordmark: lowercase "hanwa" with a square accent full stop.

const MARK_PATHS = [
  'M0 0H22V100H0Z', // left stem
  'M98 0H120V100H98Z', // right stem
  'M22 30L41 54L60 30L79 54L98 30V48L79 72L60 48L41 72L22 48Z', // "w" crossbar
];

export const markPaths = MARK_PATHS.map((d) => `<path d="${d}"/>`).join('');

export function markSvg(className = '') {
  return `<svg class="${className}" viewBox="0 0 120 100" fill="currentColor" aria-hidden="true" focusable="false">${markPaths}</svg>`;
}

export function wordmark(className = '', word = 'hanwa') {
  return `<span class="${className}" aria-hidden="true">${word}<i></i></span>`;
}
