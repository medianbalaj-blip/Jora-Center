# Jora Center storefront (redesign)

A new frontend for joracenter.com, built with React, TypeScript, Vite, Three.js (React Three Fiber), GSAP/ScrollTrigger, Lenis and Motion.

## What's in it

- **Real catalogue.** All 302 products (names, prices, stock, EAN codes, descriptions, galleries) and the 6 categories come from joracenter.com, snapshot taken 3 Dec 2026. The data is in `public/data/catalog.json` and the images are in `public/media/`.
- **Pages:** home, all products, the 6 category pages, product pages, offers, Jora Center Card, about, favourites, and a 404 page. URLs match the live site (`/produktet/kategoria/<cat>/<slug>`, `/oferta`, `/jora-center-card`, `/rreth-nesh`), and the old `/products/category/...` links redirect.
- **3D hero:** a red showroom of real product cut-outs on plinths. The camera dollies through it as you scroll, and you can click a product to open it. On low-power devices, when the user has reduced motion turned on, or when Save-Data is on, a 2.5D version is shown instead. Add `?3d=full`, `?3d=lite` or `?3d=none` to the URL to force a version.

## Content added in v2 (from joracenter.com, 7 Dec 2026)

- Fresh prices and stock for all 302 products.
- The 7 most recent flyers (`src/lib/site.ts` → `FLYERS`). The newest one is shown automatically, with a live countdown while it is running. To add a new flyer, put it at the top of the list and drop its cover in `public/media/flyers/`.
- Real photos of the Komoran and Sllatinë e Madhe stores.
- Delivery and returns policy pages (`/politika-dergesave`, `/politika-kthimit`), a careers page (`/karriera`) with all 16 positions, and support email and hours.
- **Note:** the live homepage says "Kthim brenda 14 ditësh", but the live returns policy says return requests must be made within 24 hours. This site follows the policy (24 hours). Update `PERKS` in `src/sections/Trust.tsx` once you decide which one is correct.

## v3 additions

- Pinned "Produkti në fokus" scroll story (Arzum OKKA Espresso Pro, real features and stock), a draggable rail of big-ticket items, a red "product trail" band (move the mouse to leave a trail of real products), stacking delivery/returns cards, kinetic hero letters that react to the cursor, and price digits that roll into place on product pages.
- From the older jora.center site and the public Facebook page: founded in 2014 in Komoran, opening hours (every day 07:00–23:00), and 82% recommend from 294 Facebook reviews (`HISTORY` in `src/lib/site.ts`). Check that these are still current before going live.

## v4 motion layer

`src/lib/fxGlobal.ts` adds site-wide motion without touching React-managed DOM: in-view reveals (product images unveil, price tags stamp on, text blurs in), magnetic buttons, click ripples, scroll-velocity lean on product grids and letter scramble on nav and footer links. Plus a spinning flyer badge in the hero, a trailing cursor ring, heart bursts on favourites, a cart-icon wiggle, a back-to-top button with a progress ring, a product-shuffle preloader, and outlined marquees in category headers. Everything is disabled automatically for visitors who prefer reduced motion.

## Cart and checkout: how the integration works

- The cart is saved in `localStorage` under **`jora-cart:guest`**, using **exactly the same item format** as the live store (`id, name, category, size, discount, imageUrl, price, stock, quantity`).
- "Përfundo porosinë" opens the existing checkout at **`/arka`**. Login, register, orders, the account wishlist and the policy pages also link to the existing store routes (see `src/lib/config.ts`).
- Like the live store, checkout is only allowed once the subtotal reaches **50 €**.
- **Important:** browsers only share `localStorage` within the same domain. The cart reaches the existing checkout **only when this site is served from joracenter.com itself**, with the store's backend still answering `/arka`, `/hyrje`, `/llogaria/*` and `/api/*`. On any other domain, the site works fully but checkout opens joracenter.com with an empty cart, and the drawer shows a note explaining this.
- For a full integration, your developer should replace `public/data/catalog.json` with live calls to the store API in `src/lib/catalog.tsx`, which is the only place data is loaded.

## Publish

The `dist/` folder is the finished website. Upload its contents to any static host:

- **Netlify:** drag the folder in. `_redirects` is included.
- **Vercel:** deploy the folder. `vercel.json` is included.
- **cPanel/Apache:** upload to `public_html`. `.htaccess` is included.
- **GitHub Pages:** `404.html` is included.

The site must be served from the domain root (`/`).

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # outputs dist/
```

## Updating content

- Products, prices and stock: `public/data/catalog.json`. Rebuild it from the live store, or wire up the API as described above.
- Current flyer: `CURRENT_FLYER` in `src/sections/WeeklyOffers.tsx`.
- Contact details, store locations, app links: `src/lib/config.ts`.
