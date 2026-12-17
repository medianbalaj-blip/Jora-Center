# Jora Center — website v5

A new build of jora-center.vercel.app. The old deploy (repo `GitHub/Jora-Center`) held only the
compiled `dist` of v4 with no source code, so v5 was rebuilt from scratch with source included.

## Stack

Vite 8 · React 19 · react-router 7 · TypeScript · GSAP 3.15 (ScrollTrigger, SplitText, Draggable,
Inertia, Flip) · Lenis (smooth scroll) · Three.js (3D showroom in the hero) · Archivo variable (wdth).

```
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc + vite build -> dist/
npm run preview    # serves dist/ on :4402 (scripts/serve.mjs, SPA fallback)
```

## Content and sources

- **Products:** `public/data/catalog.json` (302 products, 6 categories), a joracenter.com snapshot
  from 3–7 Dec 2026, copied from the old deploy, along with the photos in `public/media/`.
  joracenter.com could not be opened from this environment, so the catalog was not refreshed;
  regenerate it from the store's API before go-live.
- **Facts:** all in `src/lib/site.ts` (phone, email, support hours, both stores, flyers,
  card, careers, delivery and returns policy). Change them there and nowhere else.
- **Flyers:** `FLYERS` in `site.ts`. The countdown shows only while a flyer is active; the
  newest one (4–6 Dec 2026) has ended, so the site shows it as "Fletushka e fundit".

### Left out on purpose (awaiting client confirmation)

These came from older sources (jora.center / Facebook), not from joracenter.com:
"founded 2014", "82% recommend (294 reviews)", "every day 07:00–23:00".

Note: the joracenter.com policy says returns are reported **within 24 hours** of delivery;
some older texts mention "14 days". The site uses 24 hours. Confirm with the client.

## Cart and checkout

The cart uses the same localStorage key and format as the live store
(`jora-cart:guest`, `{id,name,category,size,discount,imageUrl,price,stock,quantity}`), minimum
50 €. "Përfundo porosinë" leads to `/arka` on joracenter.com (a relative path when the site
is served on joracenter.com itself).

## Motion

- Preloader (once per session), page transitions with a curtain, custom cursor, magnetic buttons.
- Hero: Three.js showroom (products on plinths, camera dolly on scroll, hover/click on products).
  `sceneTier()` in `src/lib/motion.ts`: full / lite (touch, low memory) / none (reduced motion,
  Save-Data). Override for testing: `?3d=full|lite|none`.
- Pinned sections: horizontal departments, Spotlight (Arzum OKKA), Story; stacked cards.
  `resortTriggers()` re-sorts ScrollTriggers into page order (sections set up at different times).
- `prefers-reduced-motion`: every section has a static fallback.
- Dev only: `window.__gsap` and `window.__st` for inspection in the console.

## Deploy

`npm run build`, then publish `dist/` (Vercel: framework "Vite", output `dist`;
`public/vercel.json` holds the SPA rewrites). To keep the old repo, copy `dist/*` into
`GitHub/Jora-Center` and push from there.
