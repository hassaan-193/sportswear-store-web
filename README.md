# Deeshawears storefront

Web front end for a tailor-made sportswear, bags and gloves store, built with [Next.js](https://nextjs.org) 16 (App Router), React 19 and TypeScript. It is available in English and German (`/en`, `/de`) and reads all catalogue data from a separate Laravel API.

> This version of Next.js has breaking changes compared with older releases. Before changing framework-level code, read the matching guide in `node_modules/next/dist/docs/` (see `AGENTS.md`).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000 (redirects to /en)
```

The pages fetch from the Laravel API on the server, and the browser calls `/api/*`, which Next proxies to the same API (`next.config.ts`). By default the API is expected at `http://127.0.0.1:8765`. To use another address, set it before starting:

```bash
API_ORIGIN=https://api.example.com npm run dev
```

### No backend yet? Use the mock API

`scripts/mock-api.mjs` is a small stand-in that serves sample categories, 30 sample products, contact details, countries, a catalogue entry and a blog post, using the product photos in `public/img`.

```bash
npm run mock       # terminal 1: mock API on http://127.0.0.1:8765
npm run dev        # terminal 2
```

The mock is sample data only. It does not implement the inquiry form's captcha and submit endpoints, so the contact form will show an error when sent. Stop the mock and start the real API on the same port when it is available.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint (the vendored `src/components/reactbits/` folder is ignored) |
| `npm run mock` | Mock API on port 8765 (`PORT` overrides it) |

## API endpoints used

All requests go to `${API_ORIGIN}/api<path>?locale=<en|de>`. Response shapes are in `src/lib/types.ts`.

| Endpoint | Used for |
| --- | --- |
| `/home`, `/categories`, `/contact` | Layout, home page, footer |
| `/products?category=&q=&page=&per_page=` | Catalogue, category and search pages |
| `/products/{slug}` | Product page |
| `/posts/{slug}`, `/countries`, `/catalogues` | Blog post, locations, PDF catalogue |
| `/selection?ids=`, `/suggest?q=` | Quote and favourites panels, search suggestions (browser calls) |
| `/captcha/new`, `POST /inquiries` | Contact / quote inquiry form (browser calls) |

## Pages

`/[locale]` home, `/products`, `/category/[cat]`, `/category/[cat]/[sub]`, `/product/[slug]`, `/manufacturing`, `/about-us`, `/contact-us`, `/catalogue`, `/size-charts`, `/graphics-fonts`, `/pantone`, `/samples`, `/locations`, `/blog-standard`, `/blog/[slug]` and the team-pack article. Product, quote and favourites state lives in the browser (`src/lib/store.ts`).

## Design

The look is a minimal white editorial style: black hairline rules, square photos, small spaced capitals, outlined and arrow-chip pill buttons, Inter for text and a system monospace for small labels. The site is light-only.

- `src/app/globals.css` is the original base stylesheet. `src/app/aether.css` is loaded after it and holds the current design tokens and overrides; edit it for visual changes.
- `src/components/AetherHome.tsx` contains the home page sections. `src/components/Chrome.tsx` holds the header, footer, menus and floating buttons.
- Copy comes from `src/lib/i18n.ts`. A few editorial strings (for example the stats labels and the tag artwork) are English only.

### Motion and libraries

| Library | Where |
| --- | --- |
| [Lenis](https://lenis.darkroom.engineering) | Smooth scrolling site-wide (`SmoothScroll.tsx`) |
| [AOS](https://michalsnik.github.io/aos/) | Scroll-in animations; elements are tagged in one place (`AosInit.tsx`) |
| [NumberFlow](https://number-flow.barvian.me) | Rolling stat digits (`StatNumber.tsx`) |
| three.js | Hanging tag (`HangingTag.tsx`) and the older WebGL hero ring (`HeroGL.tsx`) |
| gsap, motion | Used by the React Bits components below |
| [React Bits](https://reactbits.dev) | FlowingMenu, SplitText, DepthCarousel, Lanyard, plus CountUp and Magnet, copied into `src/components/reactbits/` and used as shipped |

Animations are skipped for visitors who prefer reduced motion, and the 3D tag only loads on wide screens.

## Things to replace before launch

- **Home stats** (`FILLER` in `AetherHome.tsx`): "500+ teams", "30+ countries" and "1,000+ designs" are placeholders. The strip uses the API's `usps` first, skips zero values, then fills up to four.
- **Hanging tag artwork:** `public/img/tag/front.svg` and `back.svg` are simple placeholders.
- **Hero image:** `public/img/home/macro.webp`, set in `AetherHome.tsx`.
- **Brand name:** the header, footer wordmark and page titles use the `BRAND` constant in `src/lib/api.ts`. The tag artwork in `public/img/tag/` has the name written into the SVGs, so update those too if it changes.

## Project layout

```
src/app/            routes, layouts, globals.css, aether.css
src/components/     site components; reactbits/ holds vendored third-party code
src/lib/            api client, i18n strings, types, browser store
public/img/         product, category, hero and tag images
scripts/            mock-api.mjs
```
