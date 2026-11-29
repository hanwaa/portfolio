import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// "Inspect mode": the sections after the opening treat the work the way a
// security person would look at it. Files get declassified, a terminal is
// queried, a portrait is scanned and the name is decrypted.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => matchMedia('(min-width: 861px)').matches;
const GLYPHS = '#%&*+=<>/\[]{}01x$@';

export function initInspect() {
  modules();
  signatureHash();
  if (reduce) {
    document.documentElement.classList.add('inspect-static');
    darkZones();
    return;
  }
  archive();
  terminal();
  scan();
  // Created after the pins above so its positions include their spacing.
  darkZones();
}

/* Header uses its dark palette over dark zones. */
function darkZones() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  document.querySelectorAll('[data-dark-zone]').forEach((zone) => {
    ScrollTrigger.create({
      trigger: zone,
      start: 'top 40px',
      end: 'bottom 40px',
      onToggle: (self) => header.classList.toggle('is-on-dark', self.isActive),
    });
  });
}

/* Projects: a horizontal archive. Each file's redaction bars clear and its
   screen is scanned in as it reaches the middle of the viewport. */
function archive() {
  const section = document.querySelector('.work');
  const pin = section?.querySelector('.work__pin');
  const track = section?.querySelector('.work__track');
  if (!track) return;
  const files = gsap.utils.toArray(track.querySelectorAll('.file'));
  const count = section.querySelector('[data-work-count]');
  const bar = section.querySelector('.work__bar i');

  const declassify = (file, opts) => {
    const tl = gsap.timeline({ scrollTrigger: opts });
    tl.fromTo(file.querySelectorAll('.redact'), { '--w': '100%' }, { '--w': '0%', duration: 0.9, ease: 'power3.inOut', stagger: 0.15 })
      .fromTo(file.querySelector('.win'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power2.inOut' }, 0)
      .fromTo(
        file.querySelector('.file__scan'),
        { top: '0%', autoAlpha: 1 },
        { top: '100%', duration: 1.1, ease: 'power2.inOut', immediateRender: false },
        0,
      )
      .to(file.querySelector('.file__scan'), { autoAlpha: 0, duration: 0.2 }, '>-0.1')
      .from(file.querySelectorAll('.file__spec, .file__btn'), { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.5);
    return tl;
  };

  if (!wide()) {
    inspectList(section, files);
    return;
  }

  const distance = () => track.scrollWidth - document.documentElement.clientWidth;
  const slide = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${distance()}`,
      pin,
      scrub: 0.8,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const i = Math.min(files.length - 1, Math.round(self.progress * (files.length - 1)));
        count.textContent = String(i + 1).padStart(2, '0');
        gsap.set(bar, { scaleX: self.progress });
      },
    },
  });

  files.forEach((f, i) =>
    declassify(
      f,
      // The first file is already on screen when the section arrives.
      i === 0
        ? { trigger: section, start: 'top 55%', toggleActions: 'play none none none' }
        : { trigger: f, containerAnimation: slide, start: 'left 75%', toggleActions: 'play none none none' },
    ),
  );
}

/* Phones: an inspection list. The scroll itself declassifies each file as it
   rises toward the middle of the screen (and covers it again on the way
   back): redaction wears off, the screen is scanned in behind a scan line,
   the title decrypts letter by letter and the tab counts the scan up. A HUD
   pinned under the header names the file being read. */
function inspectList(section, files) {
  const hudNo = section.querySelector('[data-hud-no]');
  const hudName = section.querySelector('[data-hud-name]');
  const setHud = (f, i) => {
    if (hudNo) hudNo.textContent = String(i + 1).padStart(2, '0');
    if (hudName) hudName.textContent = f.dataset.slug || '';
  };
  if (files[0]) setHud(files[0], 0);

  files.forEach((file, i) => {
    const redacts = file.querySelectorAll('.redact');
    const win = file.querySelector('.win');
    const scanLine = file.querySelector('.file__scan');
    const status = file.querySelector('[data-status]');
    const title = file.querySelector('[data-decode]');
    const text = title?.textContent || '';
    const rest = file.querySelectorAll('.file__spec, .file__btn');
    let last = -1;
    if (status) status.textContent = 'scan 00%';

    const decode = (p) => {
      if (!title) return;
      const solved = Math.floor(p * text.length);
      if (solved === last) return;
      last = solved;
      title.textContent = [...text]
        .map((c, k) => (k < solved || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
        .join('');
    };

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: file,
        start: 'top 92%',
        end: 'center 52%',
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;
          decode(Math.min(1, p * 1.15));
          if (status) {
            status.textContent = p >= 0.995 ? 'declassified' : `scan ${String(Math.round(p * 100)).padStart(2, '0')}%`;
            status.classList.toggle('is-clear', p >= 0.995);
          }
        },
      },
    });
    tl.fromTo(redacts, { '--w': '100%' }, { '--w': '0%', duration: 0.6, stagger: 0.12 }, 0.15)
      .fromTo(win, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.85 }, 0)
      .fromTo(scanLine, { top: '0%', autoAlpha: 1 }, { top: '100%', duration: 0.85, immediateRender: false }, 0)
      .to(scanLine, { autoAlpha: 0, duration: 0.08 }, 0.85)
      .fromTo(rest, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, stagger: 0.06 }, 0.62);

    // the HUD follows the file crossing the middle of the screen
    ScrollTrigger.create({
      trigger: file,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => self.isActive && setHud(file, i),
    });
  });
}

/* Terminal: commands type themselves in as you scroll; outputs appear when
   their command has finished. */
function terminal() {
  const section = document.querySelector('.console');
  if (!section) return;
  const pin = section.querySelector('.console__pin');
  const cmds = gsap.utils.toArray(section.querySelectorAll('[data-type]'));
  const outs = gsap.utils.toArray(section.querySelectorAll('[data-out]'));
  const rows = gsap.utils.toArray(section.querySelectorAll('.term__body > li'));
  const full = cmds.map((el) => el.textContent);
  const total = full.reduce((n, t) => n + t.length, 0);

  const render = (p) => {
    let budget = Math.round(p * total * 1.15); // a little slack so the last output shows
    cmds.forEach((el, i) => {
      const n = Math.max(0, Math.min(full[i].length, budget));
      el.textContent = full[i].slice(0, n);
      const done = budget >= full[i].length;
      rows[i].classList.toggle('is-visible', budget > 0 || i === 0);
      outs[i].classList.toggle('is-shown', done);
      rows[i].classList.toggle('is-typing', n > 0 && !done);
      budget -= full[i].length;
    });
  };

  render(0);

  // Pinned whenever the whole terminal fits one screen (phones included), so
  // it holds the screen while it types. If it is taller than the screen, it
  // scrolls normally and types itself once it comes into view.
  const term = section.querySelector('.term');
  const fits = term && term.offsetHeight + 120 < window.innerHeight;
  if (!wide() && !fits) {
    const st = { p: 0 };
    ScrollTrigger.create({
      trigger: section,
      start: 'top 70%',
      once: true,
      onEnter: () => gsap.to(st, { p: 1, duration: total * 0.03, ease: 'none', onUpdate: () => render(st.p) }),
    });
    return;
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: `+=${cmds.length * 45}%`,
    pin,
    scrub: true,
    onUpdate: (self) => render(self.progress),
  });
}

/* Focus: rows open on hover (desktop); on phones they are all open. */
function modules() {
  const mods = document.querySelectorAll('.mod');
  if (!matchMedia('(hover: hover)').matches) return;
  mods.forEach((m) =>
    m.addEventListener('pointerenter', () => {
      mods.forEach((o) => o.classList.toggle('is-open', o === m));
    }),
  );
}

/* About: the portrait starts as the silhouette from the opening; a scan line
   sweeps down and uncovers the photo. */
function scan() {
  const fig = document.querySelector('[data-scan]');
  if (!fig) return;
  const cover = fig.querySelector('.scan__cover');
  const line = fig.querySelector('.scan__line');
  const pct = fig.querySelector('[data-scan-pct]');
  const st = { p: 0 };
  gsap.to(st, {
    p: 100,
    ease: 'none',
    scrollTrigger: { trigger: fig, start: 'top 75%', end: 'bottom 45%', scrub: 0.5 },
    onUpdate: () => {
      cover.style.clipPath = `inset(${st.p}% 0 0 0)`;
      line.style.top = `${st.p}%`;
      line.style.opacity = st.p > 0 && st.p < 100 ? '1' : '0';
      pct.textContent = Math.round(st.p);
    },
  });
}

/* The hash under the signature is computed for real. */
async function signatureHash() {
  const out = document.querySelector('[data-hash]');
  const word = out?.dataset.word;
  if (!out || !word) return;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(word));
    const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    out.innerHTML = `<span class="hash-full">${hex}</span><span class="hash-short">${hex.slice(0, 10)}…${hex.slice(-10)}</span>`;
  } catch {
    out.textContent = 'unavailable';
  }
}
