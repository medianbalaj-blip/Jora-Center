import { useEffect } from "react";
import { gsap, prefersReduced, EASE, DUR } from "../lib/motion";

/** Surfaces that get an ink ripple from the press point (they clip it with overflow: hidden). */
const RIPPLE = ".btn, .chip, .pc__add, .rail__btn, .ai__arrow, [data-ripple]";
/** Small controls that squish and spring back instead. */
const SQUISH = "button, [role=button], .nav__icon, .pc__fav, .pd__fav";

/**
 * Global press feedback, one listener for the whole app: ripples on buttons and chips,
 * a squish-and-spring on icon buttons. Transform and opacity only; nothing when the
 * user prefers reduced motion (CSS :active still gives a small press).
 */
export function Press() {
  useEffect(() => {
    if (prefersReduced()) return;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const t = e.target as Element | null;
      if (!t?.closest) return;
      const host = t.closest<HTMLElement>(RIPPLE);
      if (host && !host.matches(":disabled")) ripple(host, e);
      const sq = t.closest<HTMLElement>(SQUISH);
      if (sq && sq !== host && !sq.matches(":disabled") && !sq.closest(RIPPLE)) squish(sq);
    };
    window.addEventListener("pointerdown", down, { passive: true });
    return () => window.removeEventListener("pointerdown", down);
  }, []);
  return null;
}

function ripple(host: HTMLElement, e: PointerEvent) {
  const r = host.getBoundingClientRect();
  const size = Math.hypot(r.width, r.height) * 2;
  const s = document.createElement("span");
  s.className = "ripple";
  s.setAttribute("aria-hidden", "true");
  s.style.width = s.style.height = `${size}px`;
  s.style.left = `${e.clientX - r.left - size / 2}px`;
  s.style.top = `${e.clientY - r.top - size / 2}px`;
  host.appendChild(s);
  gsap.fromTo(s, { scale: 0, opacity: 0.32 }, { scale: 1, opacity: 0, duration: DUR.md, ease: EASE.soft, onComplete: () => s.remove() });
}

function squish(el: HTMLElement) {
  // a CSS transition on transform would fight the tween and make it lag and wobble
  const tp = getComputedStyle(el).transitionProperty;
  if (/\b(all|transform|scale)\b/.test(tp)) return;
  gsap.timeline({ overwrite: "auto" })
    .to(el, { scale: 0.86, duration: 0.12, ease: "power2.out" })
    .to(el, { scale: 1, duration: 0.7, ease: EASE.elastic });
}
