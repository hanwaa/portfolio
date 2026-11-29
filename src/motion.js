import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { glitchify } from './fx/glitch.js';
import { initStatement } from './fx/statement.js';
import { initInspect } from './fx/inspect.js';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE = 'expo.out';

let lenis = null;

export function initMotion() {
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const menu = initMenu();
  initAnchors(menu);
  initHeader(menu);

  const statement = document.querySelector('.statement');
  if (reduce) {
    initStatement(statement);
    initInspect();
    return;
  }

  heroIntro(initStatement(statement));
  initInspect();
  scrollReveals();
  if (finePointer) magnetic();
}

/* ── Navigation ───────────────────────────────────────────── */

function initAnchors(menu) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-scroll]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id && id.startsWith('#') ? document.querySelector(id) : null;
    if (!target) return;
    e.preventDefault();
    menu.close();
    const offset = id === '#top' ? 0 : -72;
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else window.scrollTo({ top: target.getBoundingClientRect().top + scrollY + offset, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
}

function initMenu() {
  const btn = document.querySelector('[data-menu-toggle]');
  const panel = document.getElementById('mobile-nav');
  const header = document.querySelector('[data-header]');
  let open = false;

  const set = (v) => {
    open = v;
    btn.setAttribute('aria-expanded', String(v));
    panel.hidden = !v;
    header.classList.toggle('is-menu-open', v);
    v ? lenis?.stop() : lenis?.start();
  };

  btn?.addEventListener('click', () => set(!open));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && open && (set(false), btn.focus()));
  matchMedia('(min-width: 861px)').addEventListener('change', (e) => e.matches && open && set(false));

  return { close: () => open && set(false), isOpen: () => open };
}

function initHeader(menu) {
  const header = document.querySelector('[data-header]');
  let last = scrollY;
  const update = () => {
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    header.classList.toggle('is-hidden', y > last && y > 480 && !menu.isOpen());
    last = y;
  };
  addEventListener('scroll', update, { passive: true });
  update();
}

/* ── Hero ─────────────────────────────────────────────────── */

function heroIntro(statement) {
  const tl = gsap.timeline({ defaults: { ease: EASE } });
  tl.from('.statement__sil', { autoAlpha: 0, duration: 1.6, ease: 'power2.out' }, 0)
    .from('.header__inner', { y: -24, autoAlpha: 0, duration: 1 }, 0.1)
    .from('[data-hero-fade]', { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.7);
  if (statement?.word) tl.add(statement.word.intro({ amp: 220 }), 0.5);

  // Title lines scramble in, one after another; hovering the title shakes them again.
  const title = document.querySelector('.statement__title');
  const lines = gsap.utils.toArray('.statement__title .line__inner').map((el) => glitchify(el));
  lines.forEach((g, i) => tl.add(g.intro({ amp: 120 }), 0.25 + i * 0.14));
  if (finePointer && title) {
    let busy = false;
    title.addEventListener('pointerenter', () => {
      if (busy || tl.isActive()) return;
      busy = true;
      const t = gsap.timeline({ onComplete: () => (busy = false) });
      lines.forEach((g, i) => t.add(g.pulse(), i * 0.05));
    });
  }
}

/* ── Scroll reveals ───────────────────────────────────────── */

function scrollReveals() {
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 36,
      autoAlpha: 0,
      duration: 1.2,
      ease: EASE,
      // clamp(): near the end of the page the start can always be reached
      scrollTrigger: { trigger: el, start: 'clamp(top 88%)', once: true },
    });
  });

  const contactLines = gsap.utils.toArray('.contact__title .line__inner').map((el) => glitchify(el));
  ScrollTrigger.create({
    trigger: '.contact',
    start: 'clamp(top 70%)',
    once: true,
    onEnter: () => contactLines.forEach((g, i) => g.intro({ amp: 180, delay: i * 0.14 })),
  });

  // The compose form reveals through its data-reveal attribute like the rest
  // of the section. (A second tween on it used to fight the first: whichever
  // finished last won, so the form sometimes stayed invisible.)

  // Trigger positions are measured once; re-measure whenever the page height
  // changes afterwards (web fonts, the signature canvas), or a reveal near the
  // end of the page could sit at a position that is never reached.
  let lastH = document.documentElement.scrollHeight;
  let timer = 0;
  new ResizeObserver(() => {
    const h = document.documentElement.scrollHeight;
    if (Math.abs(h - lastH) < 2) return;
    lastH = h;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 200);
  }).observe(document.body);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* ── Magnetic buttons ─────────────────────────────────────── */

function magnetic() {
  document.querySelectorAll('.magnetic').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    const strength = el.classList.contains('compose__send') ? 0.25 : 0.2;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' });
    });
  });
}
