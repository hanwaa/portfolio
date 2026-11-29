import gsap from 'gsap';

// Splits an element's text into horizontal slices that jump sideways
// and snap into place. The original text stays in the DOM (readable
// by screen readers); the slices are decorative copies.

const rand = gsap.utils.random;

export function glitchify(el, { bands = 7 } = {}) {
  const text = el.textContent;
  el.classList.add('glitch');
  el.textContent = '';

  const base = document.createElement('span');
  base.className = 'glitch__base';
  base.textContent = text;
  el.append(base);

  const slices = Array.from({ length: bands }, (_, i) => {
    const s = document.createElement('span');
    s.className = 'glitch__slice';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = text;
    const top = (i / bands) * 100;
    const bottom = 100 - ((i + 1) / bands) * 100;
    s.style.clipPath = `inset(${top}% -2% ${bottom}% -2%)`;
    el.append(s);
    return s;
  });

  const tinted = slices.filter((_, i) => i % 3 === 1);

  const jitter = (tl, steps, amp) => {
    for (let k = 0; k < steps; k++) {
      const fall = 1 - k / steps;
      tl.to(slices, { x: () => rand(-amp, amp) * fall, duration: 0.055, ease: 'steps(1)' });
    }
  };

  const finish = (tl) =>
    tl
      .to(slices, { x: 0, duration: 0.45, ease: 'expo.out', stagger: { each: 0.02, from: 'random' } })
      .set(tinted, { color: '' })
      .set(base, { autoAlpha: 1 })
      .set(slices, { autoAlpha: 0 });

  // Full entrance: hidden → scrambled → settled.
  const intro = ({ delay = 0, amp = 140 } = {}) => {
    const tl = gsap.timeline({ delay });
    tl.set(base, { autoAlpha: 0 })
      .set(slices, { autoAlpha: 1, x: () => rand(-amp, amp) })
      .set(tinted, { color: 'var(--accent)' });
    jitter(tl, 5, amp * 0.6);
    return finish(tl);
  };

  // Short disturbance on an already visible title.
  const pulse = ({ amp = 28 } = {}) => {
    const tl = gsap.timeline();
    tl.set(base, { autoAlpha: 0 }).set(slices, { autoAlpha: 1, x: 0 }).set(tinted, { color: 'var(--accent)' });
    jitter(tl, 3, amp);
    return finish(tl);
  };

  // Swap the text (base and every slice) without rebuilding the element.
  const setText = (t) => {
    base.textContent = t;
    slices.forEach((s) => (s.textContent = t));
  };

  // Start hidden so nothing flashes before the intro plays.
  gsap.set(base, { autoAlpha: 0 });
  gsap.set(slices, { autoAlpha: 0 });

  return { intro, pulse, setText, base, el };
}
