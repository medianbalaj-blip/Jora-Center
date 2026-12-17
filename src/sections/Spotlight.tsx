import { Link } from "react-router-dom";
import { useCatalog, productUrl, stockLabel } from "../lib/catalog";
import { useCart } from "../lib/cart";
import { SPOTLIGHT } from "../lib/site";
import { gsap, useGsap } from "../lib/motion";
import { Price } from "../components/Price";
import { flyToCart } from "../components/flyToCart";
import { IArrow, IPlus } from "../components/Icons";

/** Pinned product story: the coffee machine spins in while its real features draw on. */
export function Spotlight() {
  const { bySlug, ready } = useCatalog();
  const cart = useCart();
  const p = bySlug.get(SPOTLIGHT.slug);
  const ref = useGsap<HTMLElement>(({ scope, reduced }) => {
    if (reduced || !p) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: scope, start: "top top", end: "+=280%", pin: ".sp__stage", scrub: 0.9 } });
      tl.fromTo(".sp__word", { xPercent: 25 }, { xPercent: -55, duration: 1 }, 0)
        .fromTo(".sp__prod", { scale: 0.35, rotate: -25, yPercent: 60, opacity: 0 }, { scale: 1, rotate: 0, yPercent: 0, opacity: 1, duration: 0.3, ease: "power3.out" }, 0.02)
        .fromTo(".sp__halo", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3 }, 0.05)
        .from(".sp__intro .sl", { yPercent: 110, stagger: 0.03, duration: 0.1, ease: "expo.out" }, 0.05)
        .to(".sp__intro", { opacity: 0, y: -60, duration: 0.08 }, 0.3);
      gsap.utils.toArray<HTMLElement>(".sp__pt").forEach((pt, i) => {
        const at = 0.34 + i * 0.13;
        tl.fromTo(pt.querySelector(".sp__line"), { scaleX: 0 }, { scaleX: 1, duration: 0.06 }, at)
          .fromTo(pt.querySelector(".sp__dot"), { scale: 0 }, { scale: 1, duration: 0.04, ease: "back.out(3)" }, at)
          .fromTo(pt.querySelector(".sp__ptb"), { opacity: 0, x: i % 2 ? 40 : -40 }, { opacity: 1, x: 0, duration: 0.07, ease: "power3.out" }, at + 0.03);
      });
      tl.to(".sp__prod", { rotate: 8, scale: 0.92, xPercent: -18, duration: 0.2 }, 0.75)
        .fromTo(".sp__buy", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.12, ease: "power3.out" }, 0.8)
        .to({}, { duration: 0.08 });
    });
    mm.add("(max-width: 899px)", () => {
      gsap.from(".sp__prod", { scale: 0.6, rotate: -15, opacity: 0, duration: 1.6, scrollTrigger: { trigger: ".sp__prod", start: "top 85%", once: true } });
      gsap.from(".sp__pt", { y: 40, opacity: 0, stagger: 0.12, duration: 1, scrollTrigger: { trigger: ".sp__pts", start: "top 85%", once: true } });
    });
    return () => mm.revert();
  }, [ready, !!p]);

  if (!p) return null;
  return (
    <section className="sp" ref={ref} aria-labelledby="sp-h" data-cursor-dark>
      <div className="sp__stage">
        <div className="sp__word" aria-hidden>ESPRESSO PRO</div>
        <div className="sp__intro wrap">
          <p className="kicker kicker--w">{SPOTLIGHT.kicker}</p>
          <h2 id="sp-h" className="h-sec">{SPOTLIGHT.title.map((t, i) => <span className="slm" key={i}><span className="sl">{t}</span></span>)}</h2>
        </div>
        <div className="sp__center">
          <div className="sp__halo" aria-hidden />
          <img className="sp__prod" src={p.cut ?? p.images[0]} alt={p.title} />
          <ul className="sp__pts">
            {SPOTLIGHT.points.map((pt, i) => (
              <li className={`sp__pt sp__pt--${i}`} key={pt.k}>
                <i className="sp__dot" /><i className="sp__line" />
                <div className="sp__ptb"><strong>{pt.k}</strong><span>{pt.v}</span></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="sp__buy">
          <small>Arzum OKKA · Espresso Pro</small>
          <Price value={p.price} className="sp__price" />
          <span className="sp__stock">{stockLabel(p)}</span>
          <div className="sp__btns">
            <button className="btn btn--white magnetic" disabled={p.stock <= 0} onClick={(e) => { if (cart.add(p)) flyToCart(e.currentTarget.closest(".sp__stage")?.querySelector(".sp__prod") ?? null, p.cut ?? p.images[0]); }}><IPlus /> Shto në shportë</button>
            <Link to={productUrl(p)} className="btn btn--ghost-w magnetic">Detajet <IArrow /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
