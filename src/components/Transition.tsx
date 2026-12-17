import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { gsap, prefersReduced, scrollToTop, ScrollTrigger } from "../lib/motion";
import { Logo } from "./Logo";
import { PAGE_READY } from "./Page";

// Time of the most recent page mount; the event can fire before the route effect below runs.
let lastReady = 0;
if (typeof window !== "undefined") window.addEventListener(PAGE_READY, () => { lastReady = performance.now(); });

/**
 * Page transition: intercepts internal link clicks, sweeps the red shutter up over
 * the page, swaps the route underneath, then pulls the shutter away.
 */
export function Transition() {
  const nav = useNavigate();
  const loc = useLocation();
  const el = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pending = useRef(false);
  const navAt = useRef(0);

  useEffect(() => {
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
      if (prefersReduced()) { nav(to); return; }
      busy.current = true;
      const s = el.current!;
      gsap.timeline()
        .set(s, { display: "grid" })
        .fromTo(".tr__panel", { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: "expo.inOut", stagger: 0.06 })
        .fromTo(".tr__logo", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "expo.out" }, 0.35)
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
        gsap.timeline({ onComplete: () => { busy.current = false; gsap.set(el.current, { display: "none" }); } })
          .to(".tr__logo", { yPercent: -60, opacity: 0, duration: 0.4, ease: "expo.in" }, 0.05)
          .to(".tr__panel", { yPercent: -100, duration: 0.85, ease: "expo.inOut", stagger: 0.06 }, 0.15);
      });
    };
    const fallback = window.setTimeout(reveal, 1500);
    if (lastReady > navAt.current) reveal(); // page was already in the bundle and mounted first
    else window.addEventListener(PAGE_READY, reveal);
    return () => { window.removeEventListener(PAGE_READY, reveal); };
  }, [loc.pathname, loc.search]);

  return (
    <div ref={el} className="tr" aria-hidden>
      <div className="tr__panel tr__panel--a" />
      <div className="tr__panel tr__panel--b" />
      <Logo className="tr__logo" tagline={false} />
    </div>
  );
}
