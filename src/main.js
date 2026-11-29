import '@fontsource-variable/inter';
import '@fontsource-variable/inter-tight';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';

import { site } from './content.js';
import { render } from './render.js';
import { initTheme } from './theme.js';
import { initMotion } from './motion.js';
import { initContact } from './fx/contact.js';
import { initDots } from './fx/dots.js';
import { initNav } from './fx/nav.js';
import { inject } from '@vercel/analytics';

document.title = `Hanwa · ${site.name} | ${site.role}`;
render(document.getElementById('app'), site);
initTheme();
initMotion();
initNav();
initContact();
initDots(document.querySelector('[data-dots]'));
document.documentElement.classList.add('is-ready');

// Vercel Web Analytics (visitors and page views). Only reports on a Vercel
// deployment; in local development it just logs to the console.
inject();

// Footer clock in your own time zone.
const clocks = document.querySelectorAll('[data-clock]');
if (clocks.length) {
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: site.timezone, timeZoneName: 'short' });
  } catch {
    fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  const tick = () => clocks.forEach((c) => (c.textContent = fmt.format(new Date())));
  tick();
  setInterval(tick, 30_000);
}
