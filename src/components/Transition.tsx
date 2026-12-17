import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { gsap, prefersReduced, scrollToTop, ScrollTrigger, setCovered, EASE, STAGGER } from "../lib/motion";
import { useCatalog, displayName } from "../lib/catalog";
import { Logo } from "./Logo";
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
 * Fill the curtain label: one span per character, grouped in unbreakable words so a long
 * name wraps between words (built as DOM, so names are never parsed as HTML).
 */
function setLabel(host: HTMLElement | null, text: string) {
  if (!host) return;
  host.replaceChildren(...text.split(/\s+/).filter(Boolean).map((word) => {
    const w = document.createElement("span");
    w.className = "tr__word";
    w.append(...[...word].map((ch) => {
      const s = document.createElement("span");
      s.className = "tr__ch";
      s.textContent = ch;
      return s;
    }));
    return w;
  }));
}

/**
 * Page transition: intercepts internal link clicks, sweeps two leaning panels up over the
 * page with the destination's name rising letter by letter, swaps the route underneath,
 * waits for the new page to mount, then pulls the shutter away.
 */
export function Transition() {
  const nav = useNavigate();
  const loc = useLocation();
  const { bySlug, catBySlug } = useCatalog();
  const names = useRef({ bySlug, catBySlug });
  names.current = { bySlug, catBySlug };
  const el = useRef<HTMLDivElement>(null);
  const lbl = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pending = useRef(false);
  const navAt = useRef(0);

  useEffect(() => {
    const labelFor = (path: string) => {
      if (ROUTES[path]) return ROUTES[path];
      const m = path.match(/^\/produktet\/kategoria\/([^/]+)(?:\/([^/]+))?/);
      if (m?.[2]) { const p = names.current.bySlug.get(m[2]); if (p) return displayName(p).slice(0, 42); }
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
      setLabel(lbl.current, labelFor(url.pathname));
      gsap.timeline()
        .set(el.current, { display: "grid" })
        .fromTo(".tr__panel", { yPercent: 100, skewY: 7 }, { yPercent: 0, skewY: 0, duration: 0.75, ease: EASE.inOut, stagger: 0.07 })
        .fromTo(".tr__logo", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: EASE.out }, 0.35)
        .fromTo(".tr__ch", { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: EASE.out, stagger: STAGGER.chars }, 0.4)
        .add(() => { pending.current = true; navAt.current = performance.now(); nav(to); });
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [nav]);

  useEffect(() => {
    scrollToTop(true);
    if (!pending.current) return;
    pending.current = false;
    // Lift the curtain only once the new page has mounted (lazy routes may still be loading),
    // so its own reveal animations play in view instead of behind the shutter.
    let done = false;
    const reveal = () => {
      if (done) return;
      done = true;
      window.removeEventListener(PAGE_READY, reveal);
      clearTimeout(fallback);
      requestAnimationFrame(() => {
        scrollToTop(true);
        ScrollTrigger.refresh();
        setCovered(false, 0.42); // the new page sets up its reveals now; on-screen ones start as the panels clear
        gsap.timeline({ onComplete: () => { busy.current = false; gsap.set(el.current, { display: "none" }); } })
          .to(".tr__ch", { yPercent: -115, opacity: 0, duration: 0.35, ease: EASE.in, stagger: STAGGER.chars * 0.5 }, 0)
          .to(".tr__logo", { yPercent: -60, opacity: 0, duration: 0.35, ease: EASE.in }, 0.03)
          .to(".tr__panel", { yPercent: -100, skewY: -6, duration: 0.85, ease: EASE.inOut, stagger: { each: 0.07, from: "end" } }, 0.1)
          .set(".tr__panel", { skewY: 0 });
      });
    };
    const fallback = window.setTimeout(reveal, 3000); // slow chunk load: never leave the curtain down
    if (lastReady > navAt.current) reveal(); // page was already in the bundle and mounted first
    else window.addEventListener(PAGE_READY, reveal);
    return () => { window.removeEventListener(PAGE_READY, reveal); };
  }, [loc.pathname, loc.search]);

  return (
    <div ref={el} className="tr" aria-hidden>
      <div className="tr__panel tr__panel--a" />
      <div className="tr__panel tr__panel--b" />
      <div className="tr__center">
        <Logo className="tr__logo" tagline={false} />
        <div ref={lbl} className="tr__label" />
      </div>
    </div>
  );
}
