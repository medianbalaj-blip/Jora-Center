import { useEffect, useRef, useState } from "react";
import { gsap, prefersReduced, lockScroll, setCovered, EASE } from "../lib/motion";
import { useCatalog } from "../lib/catalog";
import { Logo } from "./Logo";

export const INTRO_DONE = "jora:intro-done";
const seen = () => { try { return !!sessionStorage.getItem("jora-intro"); } catch { return false; } };
export const introPlayed = { value: false };

/**
 * Cinematic intro, once per session: real product cut-outs shuffle in the middle,
 * the counter runs to the real catalogue size, the logo locks in and the red
 * shutter splits open to reveal the hero.
 */
export function Preloader() {
  const { products, categories, ready } = useCatalog();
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
      const imgs = gsap.utils.toArray<HTMLImageElement>(".pre__img");
      const count = el.querySelector(".pre__count")!;
      const total = products.length;
      const o = { v: 0 };
      gsap.set(imgs, { opacity: 0, scale: 0.6, rotate: () => gsap.utils.random(-14, 14) });
      const tl = gsap.timeline({
        onComplete: () => {
          try { sessionStorage.setItem("jora-intro", "1"); } catch { /* ignore */ }
          lockScroll(false); setGone(true);
        },
      });
      tl.from(".pre__line", { scaleX: 0, duration: 1.2, ease: "expo.inOut" }, 0)
        .from(".pre__meta span", { yPercent: 120, stagger: 0.08, duration: 0.9 }, 0.2)
        .to(o, { v: total, duration: 2.4, ease: "power2.inOut", onUpdate: () => { count.textContent = String(Math.round(o.v)).padStart(3, "0"); } }, 0.2)
        .to(".pre__bar", { scaleX: 1, duration: 2.4, ease: "power2.inOut" }, 0.2);
      // department names flip through, one per beat, while the counter runs
      const words = gsap.utils.toArray<HTMLElement>(".pre__word");
      const beat = 2.2 / Math.max(1, words.length);
      words.forEach((w, i) => {
        tl.fromTo(w, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: beat * 0.55, ease: EASE.out }, 0.3 + i * beat);
        if (i < words.length - 1) tl.to(w, { yPercent: -110, duration: beat * 0.45, ease: EASE.in }, 0.3 + (i + 1) * beat - beat * 0.3);
      });
      skipRef.current = () => tl.timeScale(5);
      imgs.forEach((img, i) => {
        tl.to(img, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 0.25 + i * 0.16)
          .to(img, { opacity: 0, scale: 1.15, duration: 0.2, ease: "power2.in" }, 0.25 + i * 0.16 + 0.17);
      });
      tl.addLabel("lock", 2.65)
        .fromTo(".pre__logo", { opacity: 0, scale: 0.7, yPercent: 30 }, { opacity: 1, scale: 1, yPercent: 0, duration: 0.9 }, "lock")
        .to(".pre__count", { yPercent: -110, duration: 0.7, ease: "expo.in" }, "lock")
        .to(".pre__words, .pre__skip", { opacity: 0, duration: 0.4 }, "lock")
        .add(() => setCovered(false, 0.45), "lock+=0.7")
        .to(".pre__panel--top", { yPercent: -100, duration: 1.3, ease: "expo.inOut" }, "lock+=0.75")
        .to(".pre__panel--bottom", { yPercent: 100, duration: 1.3, ease: "expo.inOut" }, "lock+=0.75")
        .to(".pre__center", { scale: 1.6, opacity: 0, duration: 0.9, ease: "expo.in" }, "lock+=0.55")
        .add(() => { introPlayed.value = true; window.dispatchEvent(new Event(INTRO_DONE)); }, "lock+=1.05");
    }, el);
    return () => { ctx.revert(); lockScroll(false); setCovered(false); };
  }, [skip, ready, products]);

  if (gone) return null;
  const cuts = products.filter((p) => p.cut).slice(0, 14);
  return (
    <div ref={root} className="pre" aria-hidden>
      <div className="pre__panel pre__panel--top" />
      <div className="pre__panel pre__panel--bottom" />
      <div className="pre__center">
        {cuts.map((p) => <img key={p.id} className="pre__img" src={p.cut!} alt="" />)}
        <Logo className="pre__logo" tagline={false} />
      </div>
      <div className="pre__words" aria-hidden>
        {categories.map((c) => <span key={c.slug} className="pre__word">{c.name}</span>)}
      </div>
      <button type="button" className="pre__skip" tabIndex={-1} onClick={() => skipRef.current()}>Kalo intro</button>
      <div className="pre__foot">
        <div className="pre__meta"><span>Jora Center</span><span>Komoran · Sllatinë e Madhe</span></div>
        <div className="pre__line"><i className="pre__bar" /></div>
        <div className="pre__countwrap"><span className="pre__count">000</span><small>produkte</small></div>
      </div>
    </div>
  );
}
