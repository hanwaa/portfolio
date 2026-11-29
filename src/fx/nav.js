import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Header navigation:
//  - a highlight that slides to the hovered link and settles on the section
//    currently in view (scroll-spy)
//  - link labels "decode" through random glyphs on hover
//  - a thin scroll-progress line under the header
//  - the phone menu reveals its links one after another

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GLYPHS = '#%&*+=<>/\\[]{}01x$@';

export function initNav() {
  const nav = document.querySelector('.nav');
  const pill = nav?.querySelector('.nav__pill');
  const links = nav ? [...nav.querySelectorAll('a[data-scroll]')] : [];
  let active = null;

  const moveTo = (link) => {
    if (!pill) return;
    if (!link) {
      pill.style.opacity = '0';
      return;
    }
    const ul = link.closest('ul').getBoundingClientRect();
    const r = link.getBoundingClientRect();
    pill.style.opacity = '1';
    pill.style.width = `${r.width}px`;
    pill.style.transform = `translateX(${r.left - ul.left}px)`;
  };

  // Link widths animate (the "~/" prefix slides in), so keep re-measuring
  // for a moment after every change instead of measuring once.
  let target = null;
  let until = 0;
  let ticking = false;
  const track = (link) => {
    target = link;
    until = performance.now() + 650;
    if (ticking) return;
    ticking = true;
    const step = () => {
      moveTo(target);
      if (performance.now() < until) requestAnimationFrame(step);
      else ticking = false;
    };
    requestAnimationFrame(step);
  };

  // Scroll-spy over the sections the links point to.
  links.forEach((link) => {
    const section = document.querySelector(link.getAttribute('href'));
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: (self) => {
        if (self.isActive) {
          active = link;
        } else if (active === link) {
          active = null;
        }
        links.forEach((l) => l.classList.toggle('is-active', l === active));
        if (!nav.matches(':hover')) track(active);
      },
    });
  });

  links.forEach((link) => {
    link.addEventListener('pointerenter', () => {
      track(link);
      if (!reduce) scramble(link.querySelector('[data-label]'));
    });
    link.addEventListener('focus', () => track(link));
  });
  nav?.addEventListener('pointerleave', () => track(active));
  window.addEventListener('resize', () => track(active));

  // Scroll progress.
  const bar = document.querySelector('.header__progress i');
  if (bar) {
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => (bar.style.transform = `scaleX(${self.progress})`),
    });
  }

  // Phone menu: stagger the links in each time it opens.
  const toggle = document.querySelector('[data-menu-toggle]');
  toggle?.addEventListener('click', () => {
    if (reduce || toggle.getAttribute('aria-expanded') !== 'true') return;
    gsap.fromTo(
      '.mnav__list li, .mnav__foot',
      { y: 28, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.06, overwrite: true },
    );
  });
}

function scramble(el) {
  if (!el || el._busy) return;
  const text = el.dataset.label;
  el._busy = true;
  const st = { t: 0 };
  gsap.to(st, {
    t: 1,
    duration: 0.45,
    ease: 'none',
    onUpdate: () => {
      const solved = Math.floor(st.t * text.length);
      el.textContent = [...text].map((c, i) => (i < solved ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    },
    onComplete: () => {
      el.textContent = text;
      el._busy = false;
    },
  });
}
