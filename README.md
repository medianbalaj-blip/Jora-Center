# Jora Center storefront — v5 (deployed build)

This repo holds only the **compiled build** served at jora-center.vercel.app.
The source code lives in the separate project `Documents/JORA-CENTER-WEBSITE`
(Vite + React + TypeScript, GSAP/ScrollTrigger, Lenis, Three.js). See its README for
content sources, facts awaiting client confirmation, and how the motion works.

## Updating

1. In `JORA-CENTER-WEBSITE`: `npm run build`
2. Replace everything here (except `.git` and this README) with the contents of its `dist/`,
   and copy `index.html` to `404.html` (SPA fallback for static hosts).
3. Commit and push; Vercel deploys `main`.
