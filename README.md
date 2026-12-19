# Deeshawears storefront

Web front end for a tailor-made sportswear, bags and gloves store, built with [Next.js](https://nextjs.org) 16 (App Router), React 19 and TypeScript. It is available in English and German (`/en`, `/de`) and serves its catalogue from a bundled JSON file, so it runs on Vercel with no backend.

> This version of Next.js has breaking changes compared with older releases. Before changing framework-level code, read the matching guide in `node_modules/next/dist/docs/` (see `AGENTS.md`).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000 (redirects to /en)
```

There is no separate backend. The catalogue (186 products, categories, contact details, countries, catalogue files) is read from `src/data/snapshot.json` by `src/lib/data.ts`, and the browser-side helpers are Next.js route handlers in `src/app/api/`.

### Deploying to Vercel

Import the GitHub repo at vercel.com (framework: Next.js, no build settings to change). Then add these environment variables in Project Settings:

| Variable | What for |
| --- | --- |
| `CAPTCHA_SECRET` | Any long random string; seals the contact form's check code |
| `RESEND_API_KEY`, `INQUIRY_TO_EMAIL` | Send inquiry-form emails through [Resend](https://resend.com). Without them the form says it is not set up yet |
| `INQUIRY_FROM_EMAIL` | Optional sender, e.g. `Deeshawears <sales@yourdomain.com>`. The default is Resend's test sender |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint (the vendored `src/components/reactbits/` folder is ignored) |

## Data and routes

Data paths (answered by `src/lib/data.ts`, shapes in `src/lib/types.ts`):

| Path | Used for |
| --- | --- |
| `/home`, `/categories`, `/contact` | Layout, home page, footer |
| `/products?category=&q=&page=&per_page=` | Catalogue, category and search pages |
| `/products/{slug}` | Product page |
| `/countries`, `/catalogues` | Locations, PDF catalogue |

Route handlers in `src/app/api/`: `selection` and `suggest` (quote and favourites panels, search suggestions), `captcha/new|image|audio`, and `inquiries` (the contact form). Inquiries cannot be stored on Vercel, so they are emailed instead. Logos are limited to 4 MB because Vercel functions accept at most 4.5 MB per request.
| `/captcha/new`, `POST /inquiries` | Contact / quote inquiry form (browser calls) |

## Pages

`/[locale]` home, `/products`, `/category/[cat]`, `/category/[cat]/[sub]`, `/product/[slug]`, `/manufacturing`, `/about-us`, `/contact-us`, `/catalogue`, `/size-charts`, `/graphics-fonts`, `/pantone`, `/samples`, `/locations`, `/blog-standard`, `/blog/[slug]` and the team-pack article. Product, quote and favourites state lives in the browser (`src/lib/store.ts`).

## Design

The look is a minimal white editorial style: black hairline rules, square photos, small spaced capitals, outlined and arrow-chip pill buttons, Inter for text and a system monospace for small labels. Light is the default; the Theme menu in the header's top strip also offers dark and system (saved as `sw.appearance`). Colours come from the `--ink`, `--paper` and `--soft` variables at the top of `aether.css`, so use those instead of `#000` / `#fff`; only text and buttons that sit on photos keep fixed white.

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
```
