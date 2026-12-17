import { useEffect, useRef } from "react";
import { gsap, isTouch, prefersReduced } from "../lib/motion";

/** Dot + lagging ring. Elements with data-cursor="Label" grow the ring and show the label. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (isTouch() || prefersReduced()) return;
    document.documentElement.classList.add("has-cursor");
    const d = dot.current!, r = ring.current!;
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3" }), dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });
    let current: Element | null = null;
    const move = (e: PointerEvent) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      const t = (e.target as Element)?.closest?.("[data-cursor], a, button, [role=button], input, select, textarea, label");
      if (t === current) return;
      current = t;
      const text = t?.getAttribute("data-cursor") ?? "";
      label.current!.textContent = text;
      r.classList.toggle("is-label", !!text);
      r.classList.toggle("is-link", !!t && !text);
      r.classList.toggle("is-dark", !!t?.closest("[data-cursor-dark]"));
    };
    const down = () => gsap.to(r, { scale: 0.8, duration: 0.2 });
    const up = () => gsap.to(r, { scale: 1, duration: 0.5, ease: "elastic.out(1,0.4)" });
    const leave = () => gsap.to([d, r], { opacity: 0, duration: 0.3 });
    const enter = () => gsap.to([d, r], { opacity: 1, duration: 0.3 });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    return () => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up);
      document.removeEventListener("pointerleave", leave); document.removeEventListener("pointerenter", enter);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  return (
    <div className="cursor" aria-hidden>
      <div ref={ring} className="cursor__ring"><span ref={label} /></div>
      <div ref={dot} className="cursor__dot" />
    </div>
  );
}
