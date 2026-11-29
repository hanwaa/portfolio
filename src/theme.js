const root = document.documentElement;
const media = matchMedia('(prefers-color-scheme: dark)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const resolved = () => root.dataset.theme || (media.matches ? 'dark' : 'light');
const announce = () => window.dispatchEvent(new CustomEvent('themechange', { detail: resolved() }));

export function initTheme() {
  const btn = document.querySelector('[data-theme-toggle]');
  const sync = () => btn?.setAttribute('aria-pressed', String(resolved() === 'dark'));

  const apply = (next) => {
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage unavailable: the theme still applies for this visit */
    }
    sync();
    announce();
  };

  btn?.addEventListener('click', () => {
    const next = resolved() === 'dark' ? 'light' : 'dark';

    // No View Transitions (older browsers) or reduced motion: a plain colour fade.
    if (!document.startViewTransition || reduce.matches) {
      apply(next);
      return;
    }

    // The new theme spills out of the toggle as an expanding circle.
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    // Colour transitions would fight the snapshot animation; pause them.
    root.classList.add('theme-switching');
    const t = document.startViewTransition(() => apply(next));
    t.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.15, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => {});
    t.finished.finally(() => root.classList.remove('theme-switching'));
  });

  media.addEventListener('change', () => {
    if (!root.dataset.theme) {
      sync();
      announce();
    }
  });

  sync();
}
