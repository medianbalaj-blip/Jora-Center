import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Flip } from "gsap/Flip";
import Lenis from "lenis";
import { EASE, DUR, STAGGER } from "./tokens";
import { useLayoutEffect, useRef, type DependencyList, type RefObject } from "react";

gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip);
gsap.defaults({ ease: EASE.out, duration: 1.1 });
gsap.config({ nullTargetWarn: false });

export { gsap, ScrollTrigger, SplitText, Draggable, Flip, EASE, DUR, STAGGER };

export const prefersReduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isTouch = () => typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;
export const isDesktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 900px)").matches;

/** 3D tier: full on capable desktops, lite on phones / weak GPUs, none for reduced motion or Save-Data. */
export type Tier = "full" | "lite" | "none";
export function sceneTier(): Tier {
  if (typeof window === "undefined") return "none";
  const forced = new URLSearchParams(location.search).get("3d");
  if (forced === "full" || forced === "lite" || forced === "none") return forced;
  if (prefersReduced()) return "none";
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return "none";
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return "none";
  } catch { return "none"; }
  if (isTouch() || (nav.deviceMemory && nav.deviceMemory < 4) || (navigator.hardwareConcurrency || 8) < 4) return "lite";
  return "full";
}

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/**
 * The cover: while the intro or the page curtain hides the page, entrance animations
 * must wait, or they play (and finish) unseen behind it. Whoever covers the page calls
 * setCovered(true), and setCovered(false) the moment it starts to lift.
 */
const COVER_LIFT = "jora:cover-lift";
let covered = false;
let liftAt = 0, liftLead = 0;
export const isCovered = () => covered;
/** lead: seconds until the cover is actually out of the way (the panels take a moment). */
export function setCovered(on: boolean, lead = 0) {
  covered = on;
  if (on) return;
  liftAt = performance.now(); liftLead = lead;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(COVER_LIFT));
}
/** Extra delay for entrances already on screen, so they start as the page comes into view. */
export const entranceLead = () => Math.max(0, liftLead - (performance.now() - liftAt) / 1000);
/** Runs fn now, or as soon as the cover lifts. Returns a cancel function. */
export function whenUncovered(fn: () => void): () => void {
  if (!covered) { fn(); return () => {}; }
  const h = () => fn();
  window.addEventListener(COVER_LIFT, h, { once: true });
  return () => window.removeEventListener(COVER_LIFT, h);
}

export function startSmoothScroll() {
  watchPageHeight();
  if (lenis || prefersReduced()) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, touchMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export const lockScroll = (on: boolean) => {
  document.documentElement.classList.toggle("is-locked", on);
  if (on) lenis?.stop(); else lenis?.start();
};
export const scrollToTop = (immediate = true) => {
  if (lenis) lenis.scrollTo(0, { immediate, force: true });
  else window.scrollTo({ top: 0, behavior: immediate ? "auto" : "smooth" });
};

/**
 * Runs a GSAP setup inside a gsap.context scoped to `scope`; everything it creates
 * (tweens, ScrollTriggers, SplitTexts, matchMedia) is reverted on unmount.
 */
export function useGsap<T extends HTMLElement = HTMLDivElement>(
  setup: (self: { scope: T; reduced: boolean }) => void | (() => void),
  deps: DependencyList = [],
): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cleanup: void | (() => void);
    const ctx = gsap.context(() => { cleanup = setup({ scope: el, reduced: prefersReduced() }); }, el);
    resortTriggers();
    return () => { if (typeof cleanup === "function") cleanup(); ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/**
 * Sections set up at different times (some wait for the catalog), so their ScrollTriggers
 * are created out of page order. Pins push everything after them down, so triggers must be
 * refreshed top-to-bottom: re-sort them by document position, then refresh once per frame.
 */
/**
 * Lazy images, fonts and late sections change the page height after the triggers were
 * measured, which leaves pins starting in the wrong place. Re-measure when the height
 * of the content settles (debounced; pin spacers keep the height stable, so no loop).
 */
let heightWatched = false;
function watchPageHeight() {
  if (heightWatched || typeof ResizeObserver === "undefined") return;
  heightWatched = true;
  let last = 0, timer = 0;
  new ResizeObserver(() => {
    const h = document.body.scrollHeight;
    if (Math.abs(h - last) < 4) return;
    last = h;
    clearTimeout(timer);
    timer = window.setTimeout(resortTriggers, 250);
  }).observe(document.body);
  document.fonts?.ready.then(() => resortTriggers());
}

let resortQueued = 0;
export function resortTriggers() {
  cancelAnimationFrame(resortQueued);
  resortQueued = requestAnimationFrame(() => {
    ScrollTrigger.sort((a: ScrollTrigger, b: ScrollTrigger) => {
      const ea = a.trigger, eb = b.trigger;
      if (ea && eb && ea !== eb) {
        const pos = ea.compareDocumentPosition(eb);
        if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
        if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
      }
      return a.start - b.start;
    });
    ScrollTrigger.refresh();
  });
}

// Dev-only handle for inspecting animation state from the console.
if (import.meta.env.DEV && typeof window !== "undefined") (window as unknown as { __gsap: typeof gsap; __st: typeof ScrollTrigger }).__gsap = gsap, (window as unknown as { __st: typeof ScrollTrigger }).__st = ScrollTrigger;
