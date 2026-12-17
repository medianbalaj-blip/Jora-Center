import { useEffect, useRef } from "react";
import { useCatalog } from "../lib/catalog";
import { gsap, prefersReduced, isTouch } from "../lib/motion";

/** Red band: moving the pointer drops a trail of real products that spin and fall away. */
export function Trail() {
  const { products, ready } = useCatalog();
  const band = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = band.current;
    if (!el || !ready || prefersReduced()) return;
    const cuts = products.filter((p) => p.cut).map((p) => p.cut!);
    const pool: HTMLImageElement[] = [];
    const layer = el.querySelector<HTMLElement>(".tr2__layer")!;
    for (let i = 0; i < 18; i++) { const im = document.createElement("img"); im.alt = ""; im.className = "tr2__img"; layer.appendChild(im); pool.push(im); }
    let n = 0, lx = 0, ly = 0, k = 0;
    const drop = (x: number, y: number) => {
      const im = pool[n++ % pool.length];
      im.src = cuts[k++ % cuts.length];
      gsap.killTweensOf(im);
      gsap.timeline()
        .set(im, { x, y, xPercent: -50, yPercent: -50, scale: 0.2, rotate: gsap.utils.random(-30, 30), opacity: 1, zIndex: n })
        .to(im, { scale: 1, duration: 0.5, ease: "back.out(2)" })
        .to(im, { y: y + 180, rotate: `+=${gsap.utils.random(-60, 60)}`, scale: 0.4, opacity: 0, duration: 0.9, ease: "power2.in" }, 0.55);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (Math.hypot(x - lx, y - ly) > 90) { drop(x, y); lx = x; ly = y; }
    };
    el.addEventListener("pointermove", move);
    // On touch screens the band performs on its own while visible.
    let timer = 0;
    const io = new IntersectionObserver(([en]) => {
      clearInterval(timer);
      if (en.isIntersecting && isTouch()) timer = window.setInterval(() => drop(gsap.utils.random(40, el.clientWidth - 40), gsap.utils.random(60, el.clientHeight - 60)), 420);
    });
    io.observe(el);
    return () => { el.removeEventListener("pointermove", move); io.disconnect(); clearInterval(timer); pool.forEach((p) => p.remove()); };
  }, [ready, products]);
  return (
    <section className="tr2" ref={band} data-cursor="Lëviz" data-cursor-dark aria-label="Çfarë ka sot në raftet tona">
      <div className="tr2__layer" aria-hidden />
      <div className="tr2__copy">
        <p className="tr2__big" data-reveal="chars">Çfarë ka sot në raftet tona?</p>
        <p className="tr2__small">Lëvizni mausin mbi këtë hapësirë dhe shihni çfarë ka sot në raftet tona.</p>
      </div>
    </section>
  );
}
