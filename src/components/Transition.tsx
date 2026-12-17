import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { gsap, prefersReduced, scrollToTop, ScrollTrigger, setCovered, EASE } from "../lib/motion";
import { useCatalog, displayName } from "../lib/catalog";
import { PAGE_READY } from "./Page";

// Time of the most recent page mount; the event can fire before the route effect below runs.
let lastReady = 0;
if (typeof window !== "undefined") window.addEventListener(PAGE_READY, () => { lastReady = performance.now(); });

const ROUTES: Record<string, string> = {
  "/": "Kryefaqja", "/produktet": "Të gjitha produktet", "/oferta": "Ofertat e javës", "/jora-center-card": "Jora Center Card",
  "/rreth-nesh": "Rreth nesh", "/karriera": "Karriera", "/politika-dergesave": "Politika e dërgesave",
  "/politika-kthimit": "Politika e kthimit", "/te-preferuarat": "Të preferuarat",
};

/**
 * Page change as one movement: a single dark panel (red leading edge) sweeps up over the
 * page carrying the destination's name, the route swaps underneath, and once the new
 * page has mounted the same panel carries on upward and off. Transform and opacity only.
 */
export function Transition() {
  const nav = useNavigate();
  const loc = useLocation();
  const { bySlug, catBySlug } = useCatalog();
  const names = useRef({ bySlug, catBySlug });
  names.current = { bySlug, catBySlug };
  const el = useRef<HTMLDivElement>(null);
  const lbl = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const pending = useRef(false);
  const navAt = useRef(0);

  useEffect(() => {
    const labelFor = (path: string) => {
      if (ROUTES[path]) return ROUTES[path];
      const m = path.match(/^\/produktet\/kategoria\/([^/]+)(?:\/([^/]+))?/);
      if (m?.[2]) { const p = names.current.bySlug.get(m[2]); if (p) return displayName(p); }
      if (m?.[1]) return names.current.catBySlug.get(m[1])?.name ?? "Produktet";
      return "Jora Center";
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element)?.closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const to = url.pathname + url.search + url.hash;
      const here = location.pathname + location.search;
      if (url.pathname + url.search === here) { if (url.hash) return; e.preventDefault(); scrollToTop(false); return; }
      e.preventDefault();
      if (busy.current) return;
      // filters and sorting only change the query: swap in place, no curtain
      if (prefersReduced() || url.pathname === location.pathname) { nav(to); return; }
      busy.current = true;
      setCovered(true); // hold the next page's entrance until the curtain lifts
      if (lbl.current) lbl.current.textContent = labelFor(url.pathname);
      gsap.timeline()
        .set(el.current, { display: "grid", yPercent: 100 })
        .to(el.current, { yPercent: 0, duration: 0.6, ease: EASE.inOut })
        .fromTo(".tr__label", { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: EASE.out }, 0.25)
        .add(() => { pending.current = true; navAt.current = performance.now(); nav(to); }, 0.62);
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [nav]);

  useEffect(() => {
    scrollToTop(true);
    if (!pending.current) return;
    pending.current = false;
    // Lift only once the new page has mounted (lazy routes may still be loading).
    let done = false;
    const reveal = () => {
      if (done) return;
      done = true;
      window.removeEventListener(PAGE_READY, reveal);
      clearTimeout(fallback);
      requestAnimationFrame(() => {
        scrollToTop(true);
        ScrollTrigger.refresh();
        setCovered(false, 0.35); // on-screen entrances start as the panel clears them
        gsap.timeline({ onComplete: () => { busy.current = false; gsap.set(el.current, { display: "none" }); } })
          .to(".tr__label", { yPercent: -110, duration: 0.45, ease: EASE.in }, 0)
          .to(el.current, { yPercent: -100, duration: 0.8, ease: EASE.inOut }, 0.05);
      });
    };
    const fallback = window.setTimeout(reveal, 3000); // slow chunk load: never leave the curtain down
    if (lastReady > navAt.current) reveal(); // page was already in the bundle and mounted first
    else window.addEventListener(PAGE_READY, reveal);
    return () => { window.removeEventListener(PAGE_READY, reveal); };
  }, [loc.pathname, loc.search]);

  return (
    <div ref={el} className="tr" aria-hidden>
      <div className="tr__mask"><span ref={lbl} className="tr__label" /></div>
    </div>
  );
}
