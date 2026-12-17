import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../lib/catalog";
import { gsap, Draggable, prefersReduced } from "../lib/motion";
import { ProductCard } from "../components/ProductCard";
import { IArrow } from "../components/Icons";

/** Draggable product rail with inertia, a progress line and velocity tilt. */
export function Rail({ title, lead, products, cta }: { title: string; lead?: string; products: Product[]; cta?: { to: string; label: string } }) {
  const vp = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const slideRef = useRef<(dir: number) => void>(() => {});
  useEffect(() => {
    const v = vp.current, t = track.current;
    if (!v || !t || !products.length) return;
    const bounds = () => ({ minX: Math.min(0, v.clientWidth - t.scrollWidth), maxX: 0 });
    const update = (x: number) => { const b = bounds(); if (bar.current) bar.current.style.transform = `scaleX(${b.minX ? Math.max(0.06, x / b.minX) : 1})`; };
    if (prefersReduced()) {
      t.style.overflowX = "auto";
      slideRef.current = (dir: number) => t.scrollBy({ left: dir * v.clientWidth * 0.8 });
      return;
    }
    let lastX = 0, moved = false;
    const [d] = Draggable.create(t, {
      type: "x", bounds: bounds(), inertia: true, edgeResistance: 0.85, dragClickables: true, minimumMovement: 6, allowContextMenu: true,
      onPress() { moved = false; this.applyBounds(bounds()); },
      onDrag() { moved = true; update(this.x); const vel = this.x - lastX; lastX = this.x; gsap.to(t.children, { skewX: gsap.utils.clamp(-8, 8, -vel * 0.4), duration: 0.3, overwrite: "auto" }); },
      onThrowUpdate() { update(this.x); },
      onRelease() { gsap.to(t.children, { skewX: 0, duration: 0.8, ease: "elastic.out(1,0.4)" }); },
    });
    // stop link clicks after a real drag
    const stop = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    t.addEventListener("click", stop, true);
    gsap.from(t.children, { x: 200, opacity: 0, stagger: 0.06, duration: 1.3, scrollTrigger: { trigger: v, start: "top 85%", once: true } });
    const ro = new ResizeObserver(() => d.applyBounds(bounds()));
    ro.observe(v);
    // Slide to an x position (arrow buttons, trackpad swipes); keeps Draggable in sync.
    const xTo = gsap.quickTo(t, "x", { duration: 0.9, ease: "expo.out", onUpdate: () => { d.update(); update(d.x); } });
    let target = 0;
    const slide = (dx: number) => {
      if (d.isThrowing) d.tween?.kill();
      const b = bounds();
      target = gsap.utils.clamp(b.minX, 0, (gsap.isTweening(t) ? target : d.x) + dx);
      xTo(target);
    };
    slideRef.current = (dir: number) => slide(-dir * v.clientWidth * 0.8);
    // Horizontal trackpad swipes move the rail; vertical wheel keeps scrolling the page.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      slide(-e.deltaX * 1.4);
    };
    v.addEventListener("wheel", onWheel, { passive: false });
    return () => { d.kill(); ro.disconnect(); t.removeEventListener("click", stop, true); v.removeEventListener("wheel", onWheel); slideRef.current = () => {}; };
  }, [products]);

  if (!products.length) return null;
  return (
    <div className="rail">
      <div className="wrap rail__head">
        <div>
          <h3 className="h-sub" data-reveal="lines">{title}</h3>
          {lead && <p data-reveal="fade">{lead}</p>}
        </div>
        <div className="rail__side">
          {cta && <Link to={cta.to} className="link-arrow">{cta.label} <IArrow /></Link>}
          <div className="rail__nav">
            <button type="button" className="rail__btn rail__btn--prev" aria-label="Produktet e mëparshme" onClick={() => slideRef.current(-1)}><IArrow /></button>
            <button type="button" className="rail__btn" aria-label="Produktet e radhës" onClick={() => slideRef.current(1)}><IArrow /></button>
          </div>
        </div>
      </div>
      <div className="rail__vp" ref={vp} data-cursor="Tërhiq">
        <div className="rail__track" ref={track}>
          {products.map((p) => <div className="rail__item" key={p.id}><ProductCard p={p} /></div>)}
        </div>
      </div>
      <div className="wrap rail__bar"><i ref={bar} /></div>
    </div>
  );
}
