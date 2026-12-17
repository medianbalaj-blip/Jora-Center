import { useEffect, useRef } from "react";
import { gsap, isTouch, prefersReduced, EASE } from "../lib/motion";

/**
 * Dot + lagging ring. Elements with data-cursor="Label" grow the ring and show the label;
 * links and buttons tint it; text fields turn it into a caret. The ring's skin stretches
 * along the direction of travel (from its own lag, so it settles by itself), and every
 * click sends out a pulse.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const skin = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pulses = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isTouch() || prefersReduced()) return;
    document.documentElement.classList.add("has-cursor");
    const d = dot.current!, r = ring.current!, s = skin.current!;
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3" }), dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });
    let mx = -100, my = -100, angle = 0, current: Element | null = null, plain = true;
    const move = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY;
      dx(mx); dy(my); rx(mx); ry(my);
      const t = (e.target as Element)?.closest?.("[data-cursor], a, button, [role=button], input, select, textarea, label");
      if (t === current) return;
      current = t;
      const text = t?.getAttribute("data-cursor") ?? "";
      const typing = !!t?.matches("input:not([type=checkbox]):not([type=radio]), textarea");
      label.current!.textContent = text;
      r.classList.toggle("is-label", !!text);
      r.classList.toggle("is-text", typing && !text);
      r.classList.toggle("is-link", !!t && !text && !typing);
      r.classList.toggle("is-dark", !!t?.closest("[data-cursor-dark]"));
      plain = !t;
    };
    // Stretch from the ring's lag behind the pointer: big when moving fast, 1 at rest.
    const tick = () => {
      const lx = mx - Number(gsap.getProperty(r, "x")), ly = my - Number(gsap.getProperty(r, "y"));
      const dist = Math.hypot(lx, ly);
      if (dist > 1.5) {
        const target = (Math.atan2(ly, lx) * 180) / Math.PI;
        angle += ((target - angle + 540) % 360) - 180; // shortest way round
      }
      if (r.classList.contains("is-text")) { gsap.set(s, { rotation: 0, scaleX: 1, scaleY: 1 }); angle = 0; return; }
      const k = plain ? Math.min(dist / 90, 0.55) : Math.min(dist / 260, 0.18);
      gsap.set(s, { rotation: angle, scaleX: 1 + k, scaleY: 1 - k * 0.45 });
    };
    gsap.ticker.add(tick);
    const down = (e: PointerEvent) => {
      gsap.to(r, { scale: 0.78, duration: 0.18, ease: EASE.soft });
      const p = document.createElement("i");
      p.className = "cursor__pulse";
      pulses.current?.appendChild(p);
      gsap.fromTo(p, { x: e.clientX, y: e.clientY, scale: 0.2, opacity: 0.6 }, { scale: 2.6, opacity: 0, duration: 0.7, ease: EASE.soft, onComplete: () => p.remove() });
    };
    const up = () => gsap.to(r, { scale: 1, duration: 0.6, ease: EASE.elastic });
    const leave = () => gsap.to([d, r], { opacity: 0, duration: 0.3 });
    const enter = () => gsap.to([d, r], { opacity: 1, duration: 0.3 });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up);
      document.removeEventListener("pointerleave", leave); document.removeEventListener("pointerenter", enter);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  return (
    <div className="cursor" aria-hidden>
      <div ref={pulses} className="cursor__pulses" />
      <div ref={ring} className="cursor__ring"><div ref={skin} className="cursor__skin" /><span ref={label} /></div>
      <div ref={dot} className="cursor__dot" />
    </div>
  );
}
