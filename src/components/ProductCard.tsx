import { useRef } from "react";
import { Link } from "react-router-dom";
import { type Product, money, productUrl, displayName, mainImage, stockLabel, useCatalog } from "../lib/catalog";
import { useCart } from "../lib/cart";
import { gsap, prefersReduced, isTouch } from "../lib/motion";
import { flyToCart } from "./flyToCart";
import { IHeart, IPlus } from "./Icons";

export function ProductCard({ p, eager = false, big = false }: { p: Product; eager?: boolean; big?: boolean }) {
  const cart = useCart();
  const { catBySlug } = useCatalog();
  const media = useRef<HTMLDivElement>(null);
  const heart = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLElement>(null);
  const fav = cart.isFav(p.id);
  const out = p.stock <= 0;
  const second = p.images[1];

  const tilt = (e: React.PointerEvent) => {
    if (isTouch() || prefersReduced() || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card.current, { rotateY: x * 8, rotateX: -y * 8, duration: 0.6, ease: "power3.out" });
    card.current.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    card.current.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const untilt = () => card.current && gsap.to(card.current, { rotateY: 0, rotateX: 0, duration: 1, ease: "elastic.out(1, 0.5)" });

  const add = (e: React.MouseEvent) => {
    e.preventDefault();
    if (cart.add(p)) flyToCart(media.current, p.cut ?? mainImage(p));
  };
  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const on = cart.toggleFav(p.id);
    if (on && heart.current && !prefersReduced()) {
      gsap.fromTo(heart.current, { scale: 0.4 }, { scale: 1, duration: 0.8, ease: "elastic.out(1.4, 0.3)" });
      burst(heart.current);
    }
  };

  return (
    <article ref={card} className={`pc ${big ? "pc--big" : ""} ${out ? "is-out" : ""}`} onPointerMove={tilt} onPointerLeave={untilt}>
      <Link to={productUrl(p)} className="pc__link" data-cursor="Shiko">
        <div className="pc__media" ref={media}>
          <img className="pc__img" src={mainImage(p)} alt={displayName(p)} loading={eager ? "eager" : "lazy"} decoding="async" />
          {second && <img className="pc__img2" src={second} alt="" loading="lazy" decoding="async" />}
          <span className="pc__glare" aria-hidden />
          {p.stock > 0 && p.stock <= 5 && <span className="pc__flag">Vetëm {p.stock} në stok</span>}
          {out && <span className="pc__flag pc__flag--out">Jashtë stokut</span>}
        </div>
        <div className="pc__body">
          <small className="pc__cat">{catBySlug.get(p.cat)?.name}</small>
          <h3 className="pc__name">{displayName(p)}</h3>
          <div className="pc__row">
            <strong className="pc__price">{money(p.price)}</strong>
            <span className="pc__stock">{stockLabel(p)}</span>
          </div>
        </div>
      </Link>
      <button ref={heart} className={`pc__fav ${fav ? "is-on" : ""}`} onClick={toggle} aria-pressed={fav} aria-label={fav ? "Hiq nga të preferuarat" : "Shto te të preferuarat"}>
        <IHeart size={18} filled={fav} />
      </button>
      <button className="pc__add" onClick={add} disabled={out || cart.qtyOf(p.id) >= p.stock} aria-label={`Shto në shportë: ${displayName(p)}`}>
        <IPlus size={18} /><span>Shto</span>
      </button>
    </article>
  );
}

function burst(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("i");
    s.className = "burst";
    s.style.left = `${r.left + r.width / 2}px`; s.style.top = `${r.top + r.height / 2}px`;
    document.body.appendChild(s);
    const a = (i / 10) * Math.PI * 2;
    gsap.to(s, { x: Math.cos(a) * 42, y: Math.sin(a) * 42, scale: 0, duration: 0.7, ease: "expo.out", onComplete: () => s.remove() });
  }
}
