import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCatalog, money, productUrl, displayName, type Product } from "../lib/catalog";
import { gsap, useGsap, EASE } from "../lib/motion";
import { IArrow } from "../components/Icons";

const N = 12;

/** Twelve in-stock cut-outs, taken round-robin across the departments so every aisle shows. */
function pick(products: Product[]): Product[] {
  const byCat = new Map<string, Product[]>();
  products.filter((p) => p.cut && p.stock > 0).forEach((p) => byCat.set(p.cat, [...(byCat.get(p.cat) ?? []), p]));
  const lists = [...byCat.values()];
  const out: Product[] = [];
  for (let k = 0; out.length < N && lists.some((l) => l[k]); k++) lists.forEach((l) => { if (l[k] && out.length < N) out.push(l[k]); });
  return out;
}

/**
 * "360°": a CSS-3D ring of real products that turns with scroll (pinned on desktop,
 * scrubbed in passing on phones) while the headline slides in from both edges.
 * Pure transforms on two nested layers (tilt, spin); the static ring is the no-JS and
 * reduced-motion view.
 */
export function Ring3D() {
  const { products, ready } = useCatalog();
  const items = useMemo(() => pick(products), [products]);
  const [front, setFront] = useState(0);
  const step = 360 / Math.max(1, items.length);

  const ref = useGsap<HTMLElement>(({ scope, reduced }) => {
    if (reduced || !items.length) return;
    const spin = scope.querySelector<HTMLElement>(".r3__spin")!;
    const els = gsap.utils.toArray<HTMLElement>(".r3__item", scope);
    let last = -1;
    const onUpdate = () => {
      const rot = Number(gsap.getProperty(spin, "rotationY"));
      // depth cue: items fade as they turn to the back of the ring
      els.forEach((el, i) => gsap.set(el, { opacity: 0.18 + 0.82 * ((Math.cos(((i * step + rot) * Math.PI) / 180) + 1) / 2) }));
      const i = ((Math.round(-rot / step) % items.length) + items.length) % items.length;
      if (i !== last) { last = i; setFront(i); }
    };
    const mm = gsap.matchMedia();
    const build = (pin: boolean) => {
      const tl = gsap.timeline({ onStart: onUpdate,
        defaults: { ease: "none" }, onUpdate,
        scrollTrigger: pin
          ? { trigger: scope, start: "top top", end: "+=240%", pin: ".r3__stage", scrub: 1 }
          : { trigger: scope, start: "top bottom", end: "bottom top", scrub: 1 },
      });
      tl.fromTo(spin, { rotationY: step * 2 }, { rotationY: -360 + step, duration: 1 }, 0)
        .fromTo(".r3__tilt", { rotationX: 30, z: -500, scale: 0.8 }, { rotationX: 14, z: 0, scale: 1, duration: 0.35, ease: EASE.soft }, 0)
        .fromTo(".r3__w--l", { xPercent: -110, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.3, ease: EASE.soft }, 0.02)
        .fromTo(".r3__w--r", { xPercent: 110, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.3, ease: EASE.soft }, 0.06)
        .fromTo(".r3__floor", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3 }, 0);
      if (pin) tl.to(".r3__w--l", { xPercent: -18, duration: 0.6 }, 0.4).to(".r3__w--r", { xPercent: 18, duration: 0.6 }, 0.4);
    };
    mm.add("(min-width: 900px)", () => build(true));
    mm.add("(max-width: 899px)", () => build(false));
    return () => mm.revert();
  }, [ready, items.length]);

  if (!items.length) return null;
  const f = items[front];
  return (
    <section className="r3" ref={ref} aria-labelledby="r3-h" data-cursor-dark>
      <div className="r3__stage">
        <div className="r3__head wrap">
          <p className="kicker kicker--w">Në raft sot</p>
          <h2 id="r3-h" className="r3__h">
            <span className="r3__w r3__w--l">Raftet tona,</span>
            <span className="r3__w r3__w--r">360°.</span>
          </h2>
        </div>
        <div className="r3__scene" aria-hidden>
          <div className="r3__floor" />
          <div className="r3__tilt">
            <div className="r3__spin">
              {items.map((p, i) => (
                <div key={p.id} className={`r3__item ${i === front ? "is-front" : ""}`} style={{ transform: `rotateY(${i * step}deg) translateZ(var(--r3-r))` }}>
                  <img src={p.cut!} alt="" loading="lazy" draggable={false} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="r3__cap wrap" aria-live="polite">
          <small>{String(front + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</small>
          <Link to={productUrl(f)} className="r3__name" key={f.id}>{displayName(f)}</Link>
          <span className="r3__price">{money(f.price)}</span>
          <Link to={productUrl(f)} className="btn btn--white magnetic" data-cursor="Shiko">Shiko produktin <IArrow /></Link>
        </div>
        <ul className="r3__list">
          {items.map((p) => <li key={p.id}><Link to={productUrl(p)}>{displayName(p)} · {money(p.price)}</Link></li>)}
        </ul>
      </div>
    </section>
  );
}
