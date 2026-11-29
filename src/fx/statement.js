import gsap from 'gsap';
import { glitchify } from './glitch.js';

// Opening spread: dark scene, light silhouette, giant word and the hero copy.
// Scrolling (while pinned) opens an inverting circle from the head until the
// whole scene has flipped, the skill list fills in, and the header swaps its
// colours until the circle has passed underneath it.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HEAD = { x: 0.401, y: 0.197 }; // head centre within silhouette.webp

export function initStatement(section) {
  if (!section) return null;
  const pin = section.querySelector('.statement__pin');
  const sil = section.querySelector('.statement__sil');
  const invert = section.querySelector('.statement__invert');
  const ring = section.querySelector('.statement__ring');
  const word = section.querySelector('.statement__word');
  const header = document.querySelector('[data-header]');
  const items = gsap.utils.toArray(section.querySelectorAll('.statement__list li'));

  if (reduce) {
    section.classList.add('is-static');
    return null;
  }

  const glitch = glitchify(word, { bands: 8 });
  let words = [];
  try {
    words = JSON.parse(word.dataset.words || '[]');
  } catch {
    /* single word only */
  }
  if (!words.length) words = [glitch.base.textContent];

  // Shrink long words so each one fits on a single line.
  const fit = () => {
    word.style.fontSize = '';
    const max = parseFloat(getComputedStyle(word).fontSize);
    const w = glitch.base.getBoundingClientRect().width;
    const avail = pin.clientWidth * 0.92;
    if (w > avail) word.style.fontSize = `${(max * avail) / w}px`;
  };
  document.fonts?.ready.then(fit);
  new ResizeObserver(fit).observe(pin);

  // Swap the word with a glitch whenever scroll crosses into a new segment.
  let current = 0;
  let swapTl = null;
  const showWord = (i) => {
    if (i === current) return;
    current = i;
    swapTl?.progress(1);
    glitch.setText(words[i]);
    fit();
    swapTl = glitch.intro({ amp: 180 });
  };

  // Copy blocks take turns: one block per scroll segment, the rest hidden.
  const stages = gsap.utils.toArray(section.querySelectorAll('[data-stage]')).sort(
    (a, b) => Number(a.dataset.stage) - Number(b.dataset.stage),
  );
  const counters = gsap.utils.toArray(section.querySelectorAll('[data-count]'));
  counters.forEach((el) => (el.textContent = '0'));
  let counted = false;
  const countUp = () => {
    if (counted) return;
    counted = true;
    counters.forEach((el) => {
      const o = { v: 0 };
      gsap.to(o, { v: Number(el.dataset.count), duration: 1.4, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) });
    });
  };
  // Hidden blocks (e.g. on phones) are skipped: the last shown block stays.
  const shown = () => stages.filter((el) => el.offsetParent !== null);
  // Each block is revealed piece by piece (lines, list items, stat rows),
  // from soft focus to sharp, instead of as one stiff slab.
  const parts = (el) => {
    const p = el.querySelectorAll(':scope > p, :scope > nav, :scope > li, :scope > div, :scope h1 .line');
    return p.length ? [...p] : [el];
  };
  stages.slice(1).forEach((el) => {
    gsap.set(el, { autoAlpha: 0 });
    gsap.set(parts(el), { autoAlpha: 0, y: 28, filter: 'blur(10px)' });
  });

  let stage = stages[0];
  const showStage = (i) => {
    const list = shown();
    const next = list[Math.min(i, list.length - 1)];
    if (!next || next === stage) return;
    const prev = stage;
    stage = next;

    gsap.to(parts(prev), {
      autoAlpha: 0,
      y: -18,
      filter: 'blur(8px)',
      duration: 0.45,
      ease: 'power2.in',
      stagger: 0.035,
      overwrite: true,
      onComplete: () => stage !== prev && gsap.set(prev, { autoAlpha: 0 }),
    });

    gsap.set(next, { autoAlpha: 1 });
    gsap.fromTo(
      parts(next),
      { autoAlpha: 0, y: 28, filter: 'blur(10px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, delay: 0.25, ease: 'expo.out', stagger: 0.075, overwrite: true },
    );
    if (next.contains(counters[0])) gsap.delayedCall(0.35, countUp);
  };

  // Step marker: which of the scroll stages is showing.
  const steps = gsap.utils.toArray(section.querySelectorAll('.statement__steps i'));
  const setStep = (i) => steps.forEach((el, k) => el.classList.toggle('is-active', k === i));
  setStep(0);

  // Circle geometry in pin-local pixels.
  const geo = { cx: 0, cy: 0, max: 0, header: 0 };
  const measure = () => {
    const p = pin.getBoundingClientRect();
    const s = sil.getBoundingClientRect();
    geo.cx = s.left - p.left + s.width * HEAD.x;
    geo.cy = s.top - p.top + s.height * HEAD.y;
    geo.max = Math.hypot(Math.max(geo.cx, p.width - geo.cx), Math.max(geo.cy, p.height - geo.cy)) + 4;
    // Radius at which the circle covers the whole header strip.
    const hh = header?.offsetHeight || 72;
    geo.header = Math.hypot(Math.max(geo.cx, p.width - geo.cx), Math.max(geo.cy, Math.abs(geo.cy - hh)));
  };

  const state = { r: 0 };
  const apply = () => {
    invert.style.clipPath = `circle(${state.r}px at ${geo.cx}px ${geo.cy}px)`;
    // centred with xPercent/yPercent: GSAP keeps those relative to the ring's
    // current size (a CSS translate: -50% was frozen at the 0px start size,
    // which pushed the ring off the circle as it grew)
    gsap.set(ring, {
      x: geo.cx,
      y: geo.cy,
      xPercent: -50,
      yPercent: -50,
      width: state.r * 2,
      height: state.r * 2,
      opacity: state.r > 2 && state.r < geo.max * 0.92 ? 1 : 0,
    });
    header?.classList.toggle('is-inverse', state.r < geo.header);
  };

  gsap.set(items, { autoAlpha: 0.2 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: `+=${100 + words.length * 70}%`,
      pin,
      scrub: 0.6,
      invalidateOnRefresh: true,
      onRefresh: () => {
        measure();
        apply();
      },
      onUpdate: (self) => {
        const i = Math.min(words.length - 1, Math.floor(self.progress * words.length));
        showWord(i);
        showStage(i);
        setStep(i);
      },
    },
  });

  tl.fromTo(sil, { scale: 1.1, yPercent: 5 }, { scale: 1, yPercent: 0, duration: 1 }, 0)
    .fromTo(state, { r: 0 }, { r: () => geo.max, duration: 0.75, ease: 'power2.in', onUpdate: apply }, 0.2)
    .to(items, { autoAlpha: 1, duration: 0.08, stagger: 0.12 }, 0.05);

  if (matchMedia('(hover: hover)').matches) {
    let busy = false;
    word.addEventListener('pointerenter', () => {
      if (busy) return;
      busy = true;
      glitch.pulse({ amp: 40 }).eventCallback('onComplete', () => (busy = false));
    });
  }

  measure();
  apply();
  return { word: glitch };
}
