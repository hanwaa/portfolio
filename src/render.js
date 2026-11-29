import { markSvg } from './logo.js';
import { toolIcon } from './icons.js';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Escape, then turn **text** into <strong>text</strong>.
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

const pad = (n) => String(n).padStart(2, '0');

const arrow = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const themeIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 3.75a8.25 8.25 0 0 1 0 16.5Z" fill="currentColor"/></svg>`;

const lines = (arr) =>
  arr.map((l) => `<span class="line"><span class="line__inner">${esc(l)}</span></span>`).join('');

const isExternal = (url) => /^https?:\/\//.test(url);
const ext = (url) => (isExternal(url) ? ' target="_blank" rel="noopener"' : '');

// "(01) Projects" → "projects"
const slug = (k) => String(k || '').replace(/^\(\d+\)\s*/, '').toLowerCase();

// Section heading: a path label, the title, and a blinking caret.
function head({ kicker, title, lead, id }) {
  const t = String(title).replace(/\.$/, '');
  return `
    <header class="hd">
      <p class="hd__path"><span>~/</span>${esc(slug(kicker))}</p>
      <h2 class="hd__title" id="${id}" data-reveal>${esc(t)}<span class="caret" aria-hidden="true"></span></h2>
      ${lead ? `<p class="hd__lead" data-reveal>${esc(lead)}</p>` : ''}
    </header>`;
}

function screen(p) {
  const v = p.visual || {};
  if (v.type === 'browser') {
    return `
      <div class="win win--browser">
        <div class="win__bar"><i></i><i></i><i></i><span>${esc(v.host)}</span></div>
        <img src="${esc(v.src)}" alt="Screenshot of ${esc(p.title)}" loading="lazy" width="1200" height="750" />
      </div>`;
  }
  if (v.type === 'kiosk') {
    return `
      <div class="win win--kiosk">
        <img src="${esc(v.src)}" alt="Screenshot of ${esc(p.title)}" loading="lazy" width="480" height="900" />
      </div>`;
  }
  return `
    <div class="win win--code">
      <div class="win__bar"><i></i><i></i><i></i><span>${esc(v.title || p.title)}</span></div>
      <pre class="win__code">${(v.lines || []).map((l) => `<span${/^#/.test(l) ? ' class="c"' : /^\$/.test(l) ? ' class="p"' : ''}>${esc(l)}</span>`).join('\n')}</pre>
      ${v.note ? `<p class="win__note">${esc(v.note)}</p>` : ''}
    </div>`;
}

// A project as an archive file: redacted copy that clears, a screen that gets scanned in.
function file(p, i, total) {
  const [type, stack] = String(p.category).split('·').map((x) => x.trim());
  return `
    <article class="file" style="--c1:${esc(p.colors[0])};--c2:${esc(p.colors[1])}" data-slug="${esc(p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}" aria-labelledby="file-${i + 1}">
      <div class="file__tab"><span>No. ${pad(i + 1)}</span><span class="file__status" data-status aria-hidden="true">declassified</span><span>${esc(p.year)}</span></div>
      <div class="file__body">
        <div class="file__screen" data-no="${pad(i + 1)}">${screen(p)}<span class="file__scan" aria-hidden="true"></span></div>
        <div class="file__meta">
          <h3 class="file__title" id="file-${i + 1}"><span class="sr-only">${esc(p.title)}</span><span class="redact" data-decode aria-hidden="true">${esc(p.title)}</span></h3>
          <p class="file__text"><span class="redact">${esc(p.summary)}</span></p>
          <dl class="file__spec">
            <div><dt>type</dt><dd>${esc(type)}</dd></div>
            ${stack ? `<div><dt>stack</dt><dd>${esc(stack)}</dd></div>` : ''}
          </dl>
          <a class="file__btn" href="${esc(p.url)}"${ext(p.url)}>${esc(p.cta || 'Open')} ${arrow}</a>
        </div>
      </div>
      <p class="file__foot" aria-hidden="true">${pad(i + 1)} / ${pad(total)}</p>
    </article>`;
}

function mod(sv, i, open) {
  return `
    <li class="mod${open ? ' is-open' : ''}" data-reveal>
      <span class="mod__num">[${pad(i + 1)}]</span>
      <h3 class="mod__title">${esc(sv.title)}</h3>
      <div class="mod__more">
        <div>
          <div class="mod__main">
          <p>${esc(sv.text)}</p>
          ${sv.points ? `<ul class="mod__points">${sv.points.map((pt) => { const [k, ...rest] = pt.split(': '); return `<li>${rest.length ? `<b>${esc(k)}</b> ${esc(rest.join(': '))}` : esc(pt)}</li>`; }).join('')}</ul>` : ''}
          </div>
          <ul class="tags">${sv.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
      </div>
    </li>`;
}

function fill(t, s) {
  return String(t)
    .replace(/\{name\}/g, s.name)
    .replace(/\{brand\}/g, s.brand)
    .replace(/\{role\}/g, s.role)
    .replace(/\{email\}/g, s.email);
}

// The page as an HTML string. Used in the browser by render() and at build
// time by the prerender plugin in vite.config.js, so crawlers and link
// previews get the full content without running JavaScript.
export function markup(s) {
  const year = new Date().getFullYear();
  const sec = s.sections;
  const navLinks = s.nav
    .map((n) => {
      const label = n.label.toLowerCase();
      return `<li><a href="${esc(n.href)}" data-scroll aria-label="${esc(n.label)}"><span class="nav__tilde" aria-hidden="true">~/</span><span data-label="${esc(label)}" aria-hidden="true">${esc(label)}</span></a></li>`;
    })
    .join('');
  const mobileLinks = s.nav
    .map((n, i) => `<li><a href="${esc(n.href)}" data-scroll><span class="mnav__idx">${pad(i + 1)}</span><span>${esc(n.label)}</span></a></li>`)
    .join('');
  const con = s.console;

  return `
  <a class="skip" href="#main">Skip to content</a>

  <header class="header" data-header>
    <div class="container header__inner">
      <a class="brand" href="#top" data-scroll aria-label="Hanwa, ${esc(s.name)}, home">
        ${markSvg('brand__mark')}
      </a>
      <nav class="nav" aria-label="Main"><ul><li class="nav__pill" role="presentation" aria-hidden="true"></li>${navLinks}</ul></nav>
      <div class="header__actions">
        <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch colour theme">${themeIcon}</button>
        <a class="btn btn--small btn--talk magnetic" href="#contact" data-scroll><span class="status-dot" aria-hidden="true"></span>Let’s talk</a>
        <button class="icon-btn menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-nav">
          <span class="menu-toggle__bars" aria-hidden="true"><i></i><i></i></span>
          <span class="sr-only">Menu</span>
        </button>
      </div>
    </div>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile" data-lenis-prevent hidden>
      <div class="container mnav">
        <ul class="mnav__list">${mobileLinks}</ul>
        <div class="mnav__foot">
          <a href="mailto:${esc(s.email)}">${esc(s.email)}</a>
          <span>${s.socials.map((so) => `<a href="${esc(so.url)}" target="_blank" rel="noopener">${esc(so.label)}</a>`).join('')}</span>
        </div>
      </div>
    </nav>
    <span class="header__progress" aria-hidden="true"><i></i></span>
  </header>

  <main id="main">
    <section class="statement" id="top" aria-labelledby="hero-title">
      <div class="statement__pin">
        <div class="statement__scene">
          <div class="statement__sil" role="img" aria-label="Silhouette of ${esc(s.name)}"></div>
          <p class="statement__word" aria-hidden="true" data-words="${esc(JSON.stringify(s.statement.words))}">${esc(s.statement.words[0])}</p>
        </div>
        <div class="statement__invert" aria-hidden="true"></div>
        <div class="statement__ring" aria-hidden="true"></div>
        <div class="container statement__ui">
          <div class="statement__top">
            <div class="statement__intro" data-stage="0">
              <p class="statement__eyebrow" data-hero-fade><span class="status-dot" aria-hidden="true"></span>${esc(s.availability)}</p>
              <h1 class="statement__title" id="hero-title"><span class="sr-only">${esc(s.name)}, ${esc(s.role)}. </span>${lines(s.hero.lines)}</h1>
            </div>
            <ul class="statement__list" data-stage="2">${s.statement.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          </div>
          <div class="statement__steps" aria-hidden="true">${s.statement.words.map(() => '<i></i>').join('')}</div>
          <div class="statement__bottom">
            <div class="statement__lead-wrap" data-stage="1">
              <p class="statement__label">${esc(s.hero.leadLabel)}</p>
              <p class="statement__lead">${rich(s.hero.lead)}</p>
              <nav class="statement__links" aria-label="Get started">
                <a href="#work" data-scroll><span>View my projects</span>${arrow}</a>
                <a href="#contact" data-scroll><span>Get in touch</span>${arrow}</a>
              </nav>
            </div>
            <dl class="statement__stats" data-stage="3">
              ${s.hero.stats
                .map(
                  (st) =>
                    `<div><dt>${esc(st.label)}</dt><dd>${
                      typeof st.value === 'number'
                        ? `<span data-count="${st.value}">${st.value}</span>${esc(st.suffix)}`
                        : esc(st.value)
                    }</dd></div>`,
                )
                .join('')}
            </dl>
          </div>
        </div>
      </div>
    </section>

    <section class="marquee" aria-label="Skills and tools">
      <div class="marquee__track">
        <ul class="marquee__group">${s.stack.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <ul class="marquee__group" aria-hidden="true">${s.stack.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>
    </section>

    <section class="work" id="work" aria-labelledby="work-title">
      <div class="work__pin">
        <div class="container work__top">
          ${head({ ...sec.work, id: 'work-title' })}
          <div class="work__meter" aria-hidden="true">
            <span data-work-count>01</span>
            <span class="work__bar"><i></i></span>
            <span>${pad(s.work.length)}</span>
          </div>
        </div>
        <div class="work__track">${s.work.map((p, i) => file(p, i, s.work.length)).join('')}</div>
        <div class="work__hud" aria-hidden="true"><i></i><span>file <b data-hud-no>01</b> / ${pad(s.work.length)}</span><span class="work__hud-name" data-hud-name></span></div>
      </div>
    </section>

    <section class="console" data-dark-zone aria-labelledby="console-title">
      <div class="console__pin">
        <div class="container">
          <h2 class="sr-only" id="console-title">About me, as terminal output</h2>
          <div class="term">
            <div class="term__bar"><i></i><i></i><i></i><span>${esc(con.prompt.replace(/\$$/, ''))}</span></div>
            <ol class="term__body">
              ${con.lines
                .map((l) => {
                  const out = esc(fill(l.out, s));
                  const outHtml = l.href ? `<a href="${esc(fill(l.href, s))}">${out}</a>` : out;
                  return `<li>
                  <p class="term__cmd"><span class="term__prompt" aria-hidden="true">${esc(con.prompt)}</span> <span data-type>${esc(fill(l.cmd, s))}</span></p>
                  <p class="term__out" data-out>${outHtml}</p>
                </li>`;
                })
                .join('')}
            </ol>
            <span class="term__caret" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </section>

    <section class="section focus" id="services" aria-labelledby="services-title">
      <div class="container">
        ${head({ ...sec.services, id: 'services-title' })}
        <ol class="mods">${s.services.map((sv, i) => mod(sv, i, i === 0)).join('')}</ol>
        ${s.activities ? `
        <p class="mods__label" data-reveal>${esc(s.activities.label)}</p>
        <ol class="mods mods--minor" start="${s.services.length + 1}">${s.activities.items.map((sv, i) => mod(sv, s.services.length + i, false)).join('')}</ol>` : ''}
        <a class="link-row" href="#contact" data-scroll data-reveal><span>${esc(sec.services.cta)}</span>${arrow}</a>
      </div>
    </section>

    <section class="section about" id="about" aria-labelledby="about-title">
      <div class="container about__grid">
        <figure class="scan" data-scan>
          <div class="scan__frame">
            ${s.portrait ? `<img src="${esc(s.portrait)}" alt="Portrait of ${esc(s.name)}" loading="lazy" width="1086" height="1448" />` : ''}
            <div class="scan__cover" aria-hidden="true"><div class="scan__sil"></div></div>
            <span class="scan__line" aria-hidden="true"></span>
          </div>
          <figcaption><span>${esc(s.name)}</span><span>scan <b data-scan-pct>0</b>%</span></figcaption>
        </figure>
        <div class="about__body">
          ${head({ kicker: sec.about.kicker, title: s.about.title, id: 'about-title' })}
          ${s.about.paragraphs.map((p) => `<p class="about__p" data-reveal>${esc(p)}</p>`).join('')}
        </div>
      </div>
      <div class="container profile">
        <div class="profile__col profile__col--exp" data-reveal>
          <h3 class="profile__head"><span>01</span>${esc(sec.about.timeline)}</h3>
          <ol class="xp">
            ${s.about.experience
              .map(
                (e) => `<li class="xp__row${e.to === 'now' ? ' is-now' : ''}">
              <span class="xp__when">${esc(e.from)}${e.to ? ` <i aria-hidden="true">→</i><span class="sr-only"> to</span> ${esc(e.to)}` : ''}</span>
              <span class="xp__org">${esc(e.org)}</span>
              <span class="xp__role">${esc(e.role)}</span>
            </li>`,
              )
              .join('')}
          </ol>
        </div>
        <div class="profile__col" data-reveal>
          <h3 class="profile__head"><span>02</span>Disciplines</h3>
          <ol class="disc">${s.about.disciplines.map((d, i) => `<li><span>${pad(i + 1)}</span>${esc(d)}</li>`).join('')}</ol>
        </div>
        <div class="profile__col" data-reveal>
          <h3 class="profile__head"><span>03</span>Tools</h3>
          ${s.about.tools
            .map(
              (g) => `<div class="toolset"><p class="toolset__group">${esc(g.group)}</p><ul class="toolset__items">${g.items.map((t) => { const ic = toolIcon(t); return `<li${ic.color ? ` style="--brand:${ic.color}"` : ''}>${ic.svg}${esc(t)}</li>`; }).join('')}</ul></div>`,
            )
            .join('')}
        </div>
      </div>
    </section>

    ${s.testimonial ? `
    <section class="section quote" aria-label="Testimonial">
      <div class="container">
        <figure data-reveal>
          <blockquote><p>“${esc(s.testimonial.quote)}”</p></blockquote>
          <figcaption><span><strong>${esc(s.testimonial.name)}</strong><br />${esc(s.testimonial.role)}</span></figcaption>
        </figure>
      </div>
    </section>` : ''}
  </main>

  <div class="contact-wrap" data-dark-zone>
    <section class="contact" id="contact" aria-labelledby="contact-title">
      <div class="container contact__grid">
        <div class="contact__intro">
          <p class="hd__path"><span>~/</span>${esc(slug(sec.contact.kicker))}</p>
          <h2 class="contact__title" id="contact-title">${lines(s.contact.lines)}</h2>
          <p class="contact__status" data-reveal><span class="status-dot" aria-hidden="true"></span>${esc(s.availability)} · ${esc(s.location)}, <time data-clock></time></p>
          <div class="contact__mail" data-reveal>
            <a href="mailto:${esc(s.email)}">${esc(s.email)}</a>
            <button type="button" class="contact__copy" data-copy="${esc(s.email)}" aria-live="polite">Copy</button>
          </div>
          <ul class="links" data-reveal>
            ${s.socials.map((so) => `<li><a href="${esc(so.url)}" target="_blank" rel="noopener"><span class="links__label">${esc(so.label)}</span><span class="links__handle">${esc(so.handle || '')}</span>${arrow}</a></li>`).join('')}
          </ul>
        </div>

        <form class="compose" data-compose data-to="${esc(s.email)}" data-reveal>
          <div class="compose__bar"><i></i><i></i><i></i><span>new message</span></div>
          <div class="compose__body">
            <p class="compose__to"><span>to</span>${esc(s.email)}</p>
            <label class="compose__field"><span>name</span><input name="name" type="text" autocomplete="name" placeholder="Your name" /></label>
            <fieldset class="compose__topics">
              <legend>topic</legend>
              ${s.contact.topics.map((t, i) => `<label><input type="radio" name="topic" value="${esc(t)}"${i === 0 ? ' checked' : ''} /><span>${esc(t)}</span></label>`).join('')}
            </fieldset>
            <label class="compose__field compose__field--msg"><span>message</span><textarea name="message" rows="5" placeholder="Tell me what you have in mind"></textarea></label>
            <div class="compose__foot">
              <p>${esc(s.contact.note)}</p>
              <button type="submit" class="compose__send magnetic">${esc(s.contact.send)} ${arrow}</button>
            </div>
          </div>
        </form>
      </div>
    </section>

    <div class="container sig" data-sig>
      <div class="sig__word" data-dots data-word="${esc(s.signature)}"><span class="sr-only">${esc(s.signature)}.</span><canvas aria-hidden="true"></canvas></div>
      <div class="sig__meta">
        <p class="sig__caption"><strong>${esc(s.role)}</strong><span>${esc(s.location)} · ${esc(s.dotCaption)}</span></p>
        <p class="sig__hash" aria-hidden="true"><span>sha256("${esc(s.signature)}")</span> <code data-hash data-word="${esc(s.signature)}">computing…</code></p>
      </div>
    </div>

    <footer class="footer">
      <div class="container footer__inner">
        <span>© ${year} ${esc(s.name)}</span>
        <span class="footer__time">Local time <time data-clock></time></span>
        <a href="#top" data-scroll>Back to top ↑</a>
      </div>
    </footer>
  </div>`;
}

export function render(root, s) {
  root.innerHTML = markup(s);
}
