import { defineConfig } from 'vite';
import { site } from './src/content.js';
import { markup } from './src/render.js';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const abs = (path) => new URL(path, site.url).href;

// Person + WebSite structured data, so search engines know whose site this is.
function jsonLd() {
  const person = {
    '@type': 'Person',
    '@id': `${abs('/')}#person`,
    name: site.name,
    alternateName: [site.brand, 'Hanwa'],
    url: abs('/'),
    image: abs(site.portrait),
    jobTitle: site.role,
    description: site.seo.description,
    email: `mailto:${site.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Jakarta', addressCountry: 'ID' },
    affiliation: { '@type': 'EducationalOrganization', name: 'SMA Negeri 68 Jakarta' },
    knowsAbout: site.about?.disciplines || [],
    sameAs: site.socials.map((s) => s.url),
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${abs('/')}#website`,
    url: abs('/'),
    name: `${site.brand} · ${site.name}`,
    inLanguage: 'en',
    publisher: { '@id': person['@id'] },
  };
  // "<" is escaped so the JSON can never close the script tag early.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [person, website] }).replace(/</g, '\\u003c');
}

function headTags() {
  const { title, description, image, imageAlt } = site.seo;
  const url = abs('/');
  return [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="author" content="${esc(site.name)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.brand)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(abs(image))}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(abs(image))}" />`,
    `<link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    `<script type="application/ld+json">${jsonLd()}</script>`,
  ].join('\n    ');
}

function sitemap() {
  const today = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${esc(abs('/'))}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
}

// Build only: write the page's HTML into #app (prerender), add the SEO tags
// to <head> and emit sitemap.xml. In the browser, main.js renders the same
// markup again and wires up the animations.
const seo = () => ({
  name: 'hanwa-seo',
  apply: 'build',
  transformIndexHtml(html) {
    return html
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(site.seo.title)}</title>`)
      .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(site.seo.description)}$2`)
      .replace('</head>', `    ${headTags()}\n  </head>`)
      .replace('<div id="app"></div>', `<div id="app">${markup(site)}</div>`);
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
  },
});

export default defineConfig({
  plugins: [seo()],
});
