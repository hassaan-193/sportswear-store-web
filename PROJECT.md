# Deeshawears storefront: project guide

Custom sportswear, bags and gloves storefront. A Next.js 16 (App Router) site in English and German that serves its whole catalogue from a bundled JSON file, so it runs on Vercel with no backend.

| | |
| --- | --- |
| Live site | https://sportswear-store-web.vercel.app/en |
| GitHub repo | https://github.com/hassaan-193/sportswear-store-web |
| Local folder | `D:\tmp\sportswear-store-web` |
| Live branch | `main` (every push to `main` redeploys on Vercel) |
| Stack | Next.js 16.5, React 19, TypeScript, plain CSS |

## Run it locally

Needs Node 20 or newer.

```powershell
cd D:\tmp\sportswear-store-web
npm install
npm run dev
```

Open `http://localhost:3000/en` (German: `/de`). There is no separate backend to start.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` then `npm start` | Production build and server |
| `npm run lint` | ESLint (the vendored `src/components/reactbits/` folder is ignored) |
| `npx tsc --noEmit` | Type check |

Do not run `npm run build` while `npm run dev` is running in the same folder; they share the `.next` folder.

## Deploying

1. Push to GitHub `main`. Vercel (project `sportswear-store-web`, framework Next.js) builds and publishes automatically.
2. Environment variables, set in Vercel under Project Settings, Environment Variables:

| Variable | Needed for |
| --- | --- |
| `CAPTCHA_SECRET` | A long random string. Seals the contact form's check code. Already set on Vercel. |
| `RESEND_API_KEY` | Sends inquiry emails through Resend. Not set yet. |
| `INQUIRY_TO_EMAIL` | The inbox that receives inquiries. Not set yet. |
| `INQUIRY_FROM_EMAIL` | Optional sender, e.g. `Deeshawears <sales@yourdomain.com>` |

Until `RESEND_API_KEY` and `INQUIRY_TO_EMAIL` are set, the inquiry form shows "Inquiries are not set up on this site yet". After adding them, redeploy from the Deployments tab.

## What the site has

**Header and navigation**
- A floating rounded header bar: logo, Catalogue, Manufacturing, About us and Resources, then favourites, quote, search, theme, language and a "Free design" button.
- Catalogue menu: three rounded cards (category list, sub-category tiles, photo with "View all"). Long lists scroll inside their card.
- Resources menu: rounded card with icon tiles. "Catalogue" opens the product catalogue (`/products`) and "PDF Catalogue" opens `/catalogue`.
- Phones: a bottom tab bar (Home, Catalogue, Favorites, Quote, Menu) and a menu drawer with theme, language, Free design and the five categories under Catalogue.

**Home page, in order**
hero (floating product, range thumbnails, frosted text card), scrolling category band, stats panel, Explore the range (one rounded card with a framed photo that follows the hovered row), Catalogue carousel (two rows with prev, pause and next), Featured 3D carousel, Resources and Manufacturing cards, Free design banner, Blog cards.

**Shop features**
- Catalogue, category, sub-category, search and paging pages (`/products`, `/category/...`), 186 products.
- Product page with a photo gallery, quick view, favourites and "add to quote".
- Quote list and favourites, saved in the browser and kept in sync across tabs (`src/lib/store.ts`).
- Contact and inquiry form with a logo upload (limit 4 MB, because Vercel accepts at most 4.5 MB per request) and a 5-digit image or audio check code.
- Light, dark and system themes, saved as `sw.appearance`.
- English and German.
- Responsive down to phone width. Animations respect reduced-motion.

**Other pages:** manufacturing, about us, contact, size charts, graphics and fonts, Pantone, samples, locations, blog and the team-pack article.

## Code map

```
src/app/                 routes, layouts, globals.css, aether.css
src/app/[locale]/        every page (en and de)
src/app/api/             captcha, inquiries, selection, suggest (route handlers)
src/components/          site components (reactbits/ is vendored third-party code)
src/lib/                 api.ts, data.ts, captcha.ts, i18n.ts, store.ts, types.ts
src/data/snapshot.json   the catalogue: products, categories, contact, countries (en and de)
public/img/              product, category, hero and tag images
```

Key files:
- `src/components/Chrome.tsx`: header, menus, footer, floating buttons, mobile drawer.
- `src/components/AetherHome.tsx`: the home page sections.
- `src/components/RangeMenu.tsx`, `CatalogueCarousel.tsx`, `CatalogView.tsx`: range list, carousel and catalogue pages.
- `src/lib/data.ts`: answers every data path from `snapshot.json`. `src/lib/api.ts` calls it, so pages fetch data without a server.
- `src/lib/i18n.ts`: all site text for both languages.

## Styling notes

- `globals.css` is the original base stylesheet. `aether.css` loads after it and holds the current design. **Edit `aether.css` for visual changes.** Later blocks in the file override earlier ones, so add new rules at the end.
- Colours are variables (`--ink`, `--paper`, `--soft`, `--line`, `--blue`, `--coral`). Use them, not `#000` or `#fff`.
- The theme is the `data-theme` attribute on `<html>` (`light` or `dark`).
- **Gotcha:** the light colour block uses `:root:not([data-theme="dark"])`. Written as a plain `:root`, it overrides dark mode, because both have the same specificity and the later one wins.
- Phone rules sit in two media queries near the end of `aether.css` (960px and 640px). Always check a new section at 375px wide for sideways scroll.

## Checks before pushing

1. `npx tsc --noEmit` passes.
2. Look at the change in light, dark and phone width (375px).
3. Push to `main`, wait for Vercel, then open the live URL.

## Still to do before real customers

- **Photos:** some product and range images are Mr.EURO's own, with their logo. Replace them with your own.
- **Placeholder numbers:** "500+ teams", "30+ countries" and "1,000+ designs" (`FILLER` in `AetherHome.tsx`).
- **Contact details:** `sales@example.com`, the WhatsApp number (`920000000000`) and the phone numbers are dummy values (in `snapshot.json`).
- **Inquiry email:** add `RESEND_API_KEY` and `INQUIRY_TO_EMAIL` on Vercel.
- **PDF catalogues:** the files do not exist yet, so each card opens the inquiry form with the request filled in.
- **Hanging tag artwork** (`public/img/tag/`) and the **brand name** (`BRAND` in `src/lib/api.ts`) are placeholders.
- **Known lint error:** `Chrome.tsx` has an old set-state-in-effect warning; `HeroGL.tsx` has older ones.
