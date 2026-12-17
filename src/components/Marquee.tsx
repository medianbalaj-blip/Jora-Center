import { useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReduced } from "../lib/motion";

/** Infinite marquee that speeds up, reverses with scroll direction and skews with scroll velocity. */
export function Marquee({ children, speed = 40, className = "", reverse = false }: { children: ReactNode; speed?: number; className?: string; reverse?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const track = el.querySelector<HTMLElement>(".mq__track")!;
    // xPercent (not px) so the loop stays seamless when fonts load and the width changes.
    const tween = gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 1, ease: "none", repeat: -1 });
    const setDuration = () => tween.duration(Math.max(8, track.scrollWidth / 2 / speed));
    setDuration();
    const ro = new ResizeObserver(setDuration);
    ro.observe(track);
    const skewTo = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3" });
    // Scroll velocity gives a boost that decays every frame, so the strip always settles back.
    let boost = 0, dir = 1, visible = false;
    const st = ScrollTrigger.create({
      trigger: el, start: "top bottom", end: "bottom top",
      onToggle: (s) => { visible = s.isActive; },
      onUpdate: (s) => {
        const v = s.getVelocity();
        if (s.direction) dir = s.direction;
        boost = Math.max(boost, Math.min(4, Math.abs(v) / 450));
        skewTo(gsap.utils.clamp(-10, 10, v / -250));
      },
    });
    const tick = () => {
      if (!visible && !boost) return;
      // time-based decay (same feel at 30, 60 or 120 fps): ~90% gone after 0.35 s
      if (boost) { boost *= Math.pow(0.9, gsap.ticker.deltaRatio(60)); if (boost < 0.02) { boost = 0; skewTo(0); } }
      tween.timeScale(dir * (1 + boost));
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); tween.kill(); st.kill(); ro.disconnect(); };
  }, [speed, reverse]);
  return (
    <div className={`mq ${className}`} ref={root} aria-hidden>
      <div className="mq__track"><div className="mq__set">{children}</div><div className="mq__set">{children}</div></div>
    </div>
  );
}
