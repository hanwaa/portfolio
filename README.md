# hanwa · portfolio

Personal portfolio of **Nazihan Wafi Musyafa** (hanwa), software engineer and web developer from Jakarta.

The site is built around an "inspect mode" idea: the opening is a silhouette with words that change as you scroll, projects are declassified files, a terminal answers questions about me, the portrait is scanned in, and the page signs off with a halftone signature.

## Stack

- [Vite](https://vite.dev) with plain JavaScript modules (no framework)
- [GSAP](https://gsap.com) and ScrollTrigger for the scroll animations
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- [Fontsource](https://fontsource.org) variable fonts: Inter, Inter Tight, JetBrains Mono
- [Simple Icons](https://simpleicons.org) for the tool logos
- [Vercel Web Analytics](https://vercel.com/docs/analytics) for visitor and page view counts

## Features

- Pinned opening with a silhouette, a giant word that changes on scroll, and a circular colour inversion
- Projects as a horizontal archive on desktop, and a scroll-driven "declassify" list on phones
- Terminal that types itself as you scroll
- Portrait that is scanned in from the opening silhouette
- Compose form that opens your email app with the message filled in
- Halftone dot signature drawn on a canvas
- Light and dark theme with a circular View Transition
- Respects `prefers-reduced-motion`
- Responsive from small phones to wide desktops

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev       # local dev server at http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Editing the content

All text, links, projects and experience live in one file: [`src/content.js`](src/content.js).
The markup is generated from it in [`src/render.js`](src/render.js), so most updates never touch the HTML or CSS.

| What | Where |
| --- | --- |
| Copy, projects, experience, tools, socials | `src/content.js` |
| Page markup | `src/render.js` |
| Styles and responsive rules | `src/styles.css` |
| Smooth scroll, reveals, header | `src/motion.js` |
| Opening silhouette and words | `src/fx/statement.js` |
| Projects, terminal, portrait scan | `src/fx/inspect.js` |
| Navigation highlight and progress | `src/fx/nav.js` |
| Halftone signature | `src/fx/dots.js` |
| Contact form | `src/fx/contact.js` |
| Theme switch | `src/theme.js` |
| Prerender, SEO tags, sitemap | `vite.config.js` |

Images live in `public/`:

- `saya.jpeg`: portrait used in the About section
- `scan-mask.webp`: figure mask that matches the portrait (for the scan effect)
- `silhouette.webp`: head and shoulders silhouette used in the opening
- `work/*.webp`: project screenshots

- `og.png`: 1200 × 630 link preview image
- `favicon.svg`, `favicon-48.png`, `apple-touch-icon.png`: icons
- `robots.txt`: points crawlers to the sitemap

If the portrait changes, the two masks have to be regenerated from it so their shapes still match.

## SEO

`npm run build` does more than bundle the code (see `vite.config.js`):

- **Prerender**: the page HTML from `src/render.js` is written into `index.html`, so search engines and link previews (WhatsApp, LinkedIn, X, Discord) see the full content without running JavaScript. In the browser, `main.js` renders the same markup again and starts the animations.
- **Head tags**: canonical URL, Open Graph and Twitter Card tags, icons, and JSON-LD structured data (`Person` and `WebSite`).
- **Sitemap**: `sitemap.xml` with the build date.

The site URL, title, description and preview image are set in `seo` and `url` in `src/content.js`.

## Deploying on Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Vite automatically. The defaults are correct:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy. Every push to the main branch deploys again.
5. For visitor stats, open the project's **Analytics** tab in Vercel and enable Web Analytics. The tracking script is already added in `src/main.js` (`inject()` from `@vercel/analytics`), so data starts arriving after the next deploy.

## Credits

- Brand logos from Simple Icons (CC0)
- Inter, Inter Tight and JetBrains Mono under the SIL Open Font License

## License

The code is released under the [MIT License](LICENSE).

Personal content is not covered by it: the photos and images in `public/`, the written content in `src/content.js`, and the personal branding (the name "hanwa", the H+w monogram and the favicon) are © Nazihan Wafi Musyafa, all rights reserved. If you build on this code, replace them with your own.
