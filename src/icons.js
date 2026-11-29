// Brand icons for the Tools list (Simple Icons, CC0). Only the icons used are
// imported, so the rest of the package is left out of the bundle.
import {
  siNextdotjs,
  siReact,
  siTypescript,
  siJavascript,
  siElectron,
  siTailwindcss,
  siVite,
  siPostgresql,
  siFirebase,
  siCloudflare,
  siVercel,
  siGit,
  siGithub,
  siClaude,
} from 'simple-icons';

// Generic icons for tools without an icon in Simple Icons (not brand logos).
const mixer = {
  // three faders on their tracks
  path: 'M5 2h2v6.1a3 3 0 0 1 0 5.8V22H5v-8.1a3 3 0 0 1 0-5.8zm6 0h2v12.1a3 3 0 0 1 0 5.8V22h-2v-2.1a3 3 0 0 1 0-5.8zm6 0h2v2.1a3 3 0 0 1 0 5.8V22h-2V9.9a3 3 0 0 1 0-5.8z',
  hex: '000000',
};

const byName = {
  'Next.js': siNextdotjs,
  React: siReact,
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  Electron: siElectron,
  'Tailwind CSS': siTailwindcss,
  Vite: siVite,
  PostgreSQL: siPostgresql,
  Firebase: siFirebase,
  'Cloudflare R2': siCloudflare,
  Vercel: siVercel,
  Git: siGit,
  GitHub: siGithub,
  'Claude Code': siClaude,
  'Ableton Live': mixer,
};

// Near-black brand colours would vanish on the dark theme: use the text colour.
const brandColor = (hex) => (parseInt(hex, 16) < 0x333333 ? 'var(--fg)' : `#${hex}`);

export function toolIcon(name) {
  const icon = byName[name];
  if (!icon) return { svg: '', color: '' };
  return {
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${icon.path}"/></svg>`,
    color: brandColor(icon.hex),
  };
}
