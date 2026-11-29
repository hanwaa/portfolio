// Signature as a halftone of round dots. The word is rasterised at one pixel
// per grid cell; each cell's coverage sets its dot radius, so edges stay smooth
// and the word reads clearly. Dots sweep in left to right when it comes into
// view and swell gently around the pointer.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONT = '"Inter Tight Variable", "Inter Variable", system-ui, sans-serif';

export async function initDots(root) {
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const word = (root.dataset.word || 'hanwa').toUpperCase();

  try {
    await document.fonts.load(`700 100px ${FONT}`);
  } catch {
    /* fallback font */
  }

  let W = 0;
  let H = 0;
  let dpr = 1;
  let cell = 6;
  let dots = [];
  let start = 0;
  let revealed = reduce;
  let raf = 0;
  let visible = false;
  const pointer = { x: -1e4, y: -1e4, on: false };
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();

  function layout() {
    W = root.clientWidth;
    if (!W) return;
    dpr = Math.min(devicePixelRatio || 1, 2);

    // Size the word like a display heading: about 13vw tall, capped.
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = `700 100px ${FONT}`;
    const m = probe.measureText(word);
    const asc = m.actualBoundingBoxAscent;
    const desc = Math.max(0, m.actualBoundingBoxDescent);
    const dotW = asc * 0.2;
    const unitW = m.width + dotW * 1.6;
    // ~11vw tall, but never tiny on phones (the width limit still applies).
    const targetH = Math.min(170, Math.max(window.innerWidth * 0.11, 64));
    const size = Math.min((targetH / asc) * 100, ((W * 0.98) / unitW) * 100);

    cell = Math.max(4, Math.round(size / 24));
    const scale = size / 100 / cell; // font px per cell
    const cols = Math.ceil(W / cell);
    const rows = Math.ceil(((asc + desc) * size) / 100 / cell) + 2;

    // Rasterise at one pixel per cell; alpha = coverage.
    const off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.font = `700 ${100 * scale}px ${FONT}`;
    o.textBaseline = 'alphabetic';
    o.fillStyle = '#000';
    const base = 1 + asc * scale;
    const textCols0 = m.width * (size / 100 / cell);
    const dotCells0 = Math.max(2, Math.round(asc * 0.2 * (size / 100 / cell)));
    const left = Math.max(0, Math.round((cols - (textCols0 + dotCells0 * 1.35)) / 2));
    o.fillText(word, left, base);
    const textCols = m.width * scale;
    // The full stop: a square block on the baseline, drawn as accent dots.
    const dotCells = Math.max(2, Math.round(dotW * scale));
    const dx = Math.round(left + textCols + dotCells * 0.35);
    const dy = Math.round(base - dotCells);
    const data = o.getImageData(0, 0, cols, rows).data;

    dots = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const a = data[(y * cols + x) * 4 + 3] / 255;
        const inDot = x >= dx && x < dx + dotCells && y >= dy && y < dy + dotCells;
        if (inDot) dots.push({ x, y, a: 1, accent: true, d: x / cols });
        else if (a > 0.06) dots.push({ x, y, a, accent: false, d: x / cols + (y / rows) * 0.05 });
      }
    }

    H = rows * cell;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.height = `${H}px`;
    draw(performance.now());
  }

  function draw(now) {
    const fg = css('--dots-fg') || '#ededea';
    const accent = css('--dots-accent') || '#7b8cff';
    const t = revealed ? Infinity : start ? (now - start) / 1100 : 0;
    // Light band crossing the word every ~6 s (after the reveal).
    const sweep = reduce ? null : ((now / 6000) % 1) * (W + 600) - 300;
    const maxR = cell * 0.46;
    const R = cell * 7;
    let pending = false;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      const p = Math.min(1, Math.max(0, (t - d.d) / 0.25));
      if (p < 1) pending = true;
      if (p <= 0) continue;
      const cx = d.x * cell + cell / 2;
      const cy = d.y * cell + cell / 2;
      let r = maxR * Math.sqrt(d.a) * p;
      let alpha = 1;
      if (sweep !== null && p >= 1) {
        const k = Math.exp(-(((cx - sweep) / 140) ** 2));
        r *= 0.86 + 0.24 * k;
        alpha = 0.62 + 0.38 * k;
      }
      if (pointer.on) {
        const dist = Math.hypot(cx - pointer.x, cy - pointer.y);
        if (dist < R) r = Math.min(cell * 0.62, r * (1 + 0.45 * (1 - dist / R)));
      }
      ctx.globalAlpha = d.accent ? 1 : alpha;
      ctx.fillStyle = d.accent ? accent : fg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!pending && start && !revealed) revealed = true;
    return pending;
  }

  const loop = (now) => {
    const pending = draw(now);
    raf = visible && !reduce ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => {
    if (!raf && visible) raf = requestAnimationFrame(loop);
  };

  new ResizeObserver(layout).observe(root);
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible && !start && !revealed) start = performance.now();
      visible ? kick() : (cancelAnimationFrame(raf), (raf = 0));
    },
    { threshold: 0.3 },
  ).observe(root);

  if (!reduce && matchMedia('(hover: hover)').matches) {
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.on = true;
      kick();
    });
    canvas.addEventListener('pointerleave', () => {
      pointer.on = false;
      draw(performance.now());
    });
  }

  window.addEventListener('themechange', () => draw(performance.now()));
  layout();
}
