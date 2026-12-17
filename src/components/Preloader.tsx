import { useEffect, useRef, useState } from "react";
import { gsap, prefersReduced, lockScroll, setCovered, EASE } from "../lib/motion";
import { useCatalog } from "../lib/catalog";
import { Logo } from "./Logo";

export const INTRO_DONE = "jora:intro-done";
const seen = () => { try { return !!sessionStorage.getItem("jora-intro"); } catch { return false; } };
export const introPlayed = { value: false };

/**
 * Intro, once per session, as one continuous movement: the logo rises out of a mask
 * while the counter runs to the real catalogue size, then the whole red screen lifts
 * away in a single sweep (its content a little faster, for depth) as the hero enters.
 * Transform and opacity only.
 */
export function Preloader() {
  const { products, ready } = useCatalog();
  const skipRef = useRef<() => void>(() => {});
  const [skip] = useState(() => {
    const s = seen() || prefersReduced();
    if (!s) setCovered(true); // set during the first render, before any page wires its reveals
    return s;
  });
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(skip);

  useEffect(() => {
    if (skip) { introPlayed.value = true; window.dispatchEvent(new Event(INTRO_DONE)); }
  }, [skip]);

  useEffect(() => {
    if (skip || !ready || !root.current) return;
    const el = root.current;
    lockScroll(true);
    const ctx = gsap.context(() => {
      const count = el.querySelector(".pre__count")!;
      const total = products.length;
      const o = { v: 0 };
      const done = () => { introPlayed.value = true; window.dispatchEvent(new Event(INTRO_DONE)); };
      const tl = gsap.timeline({
        onComplete: () => {
          try { sessionStorage.setItem("jora-intro", "1"); } catch { /* ignore */ }
          document.documentElement.classList.add("intro-seen");
          lockScroll(false); setGone(true);
        },
      });
      skipRef.current = () => tl.timeScale(4);
      tl.fromTo(".pre__line", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: EASE.inOut }, 0)
        .fromTo(".pre__meta span", { yPercent: 110 }, { yPercent: 0, stagger: 0.08, duration: 0.9, ease: EASE.out }, 0.15)
        .fromTo(".pre__logo", { yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: EASE.out }, 0.2)
        .fromTo(".pre__count", { yPercent: 105 }, { yPercent: 0, duration: 0.9, ease: EASE.out }, 0.25)
        .to(o, { v: total, duration: 1.7, ease: "power2.inOut", onUpdate: () => { count.textContent = String(Math.round(o.v)).padStart(3, "0"); } }, 0.3)
        .fromTo(".pre__bar", { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: "power2.inOut" }, 0.3)
        .addLabel("lift", 2.15)
        // one sweep: the screen lifts, its content moves a little faster and fades
        .add(() => setCovered(false, 0.45), "lift")
        .to(el, { yPercent: -100, duration: 1.1, ease: EASE.inOut }, "lift")
        .to(".pre__inner", { yPercent: -30, opacity: 0, duration: 0.9, ease: EASE.in }, "lift")
        .add(done, "lift+=0.35");
    }, el);
    return () => { ctx.revert(); lockScroll(false); setCovered(false); };
  }, [skip, ready, products]);

  if (gone) return null;
  return (
    <div ref={root} className="pre" aria-hidden>
      <div className="pre__inner">
        <button type="button" className="pre__skip" tabIndex={-1} onClick={() => skipRef.current()}>Kalo intro</button>
        <div className="pre__mask"><Logo className="pre__logo" tagline={false} /></div>
        <div className="pre__foot">
          <div className="pre__meta"><span>Jora Center</span><span>Komoran · Sllatinë e Madhe</span></div>
          <div className="pre__line"><i className="pre__bar" /></div>
          <div className="pre__countwrap"><span className="pre__count">000</span><small>produkte</small></div>
        </div>
      </div>
    </div>
  );
}
