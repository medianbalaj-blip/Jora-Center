import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart, MIN_ORDER } from "../lib/cart";
import { useCatalog, money, productUrl, displayName, mainImage } from "../lib/catalog";
import { storeUrl, ROUTES, isOnLiveDomain } from "../lib/site";
import { gsap, lockScroll, prefersReduced } from "../lib/motion";
import { IClose, IMinus, IPlus, IArrow, IBag } from "./Icons";

export function CartDrawer() {
  const cart = useCart();
  const { byId } = useCatalog();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lockScroll(cart.open);
    if (!cart.open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && cart.setOpen(false);
    window.addEventListener("keydown", esc);
    let ctx: gsap.Context | undefined;
    if (!prefersReduced() && root.current) ctx = gsap.context(() => {
      gsap.fromTo(".cd__shade", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" });
      gsap.fromTo(".cd__panel", { xPercent: 100 }, { xPercent: 0, duration: 0.9, ease: "expo.out" });
      gsap.from(".cd__item, .cd__empty > *", { x: 60, opacity: 0, stagger: 0.05, duration: 0.8, delay: 0.15 });
    }, root);
    return () => { window.removeEventListener("keydown", esc); ctx?.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.open]);

  if (!cart.open) return null;
  const left = Math.max(0, MIN_ORDER - cart.subtotal);
  return (
    <div className="cd" ref={root} role="dialog" aria-modal="true" aria-label="Shporta">
      <div className="cd__shade" onClick={() => cart.setOpen(false)} />
      <aside className="cd__panel">
        <header className="cd__head">
          <h2>Shporta <sup>{cart.count}</sup></h2>
          <button onClick={() => cart.setOpen(false)} aria-label="Mbyll shportën"><IClose /></button>
        </header>
        {cart.items.length === 0 ? (
          <div className="cd__empty">
            <IBag size={48} />
            <p className="cd__emptyT">Shporta jote është bosh.</p>
            <p>Shtoni produkte nga ofertat e javës ose kërkoni atë që ju duhet.</p>
            <Link to="/produktet" className="btn btn--red" onClick={() => cart.setOpen(false)}>Shiko produktet <IArrow /></Link>
          </div>
        ) : (
          <>
            <div className="cd__goal">
              <div className="cd__goalT">{left > 0 ? <>Edhe <b>{money(left)}</b> për porosinë minimale prej {money(MIN_ORDER)}</> : <>Gati për porosi. Transporti llogaritet në arkë sipas zonës.</>}</div>
              <div className="cd__bar"><i style={{ transform: `scaleX(${Math.min(1, cart.subtotal / MIN_ORDER)})` }} /></div>
            </div>
            <ul className="cd__list">
              {cart.items.map((it) => {
                const p = byId.get(it.id);
                return (
                  <li key={it.id} className="cd__item">
                    <img src={p ? (p.cut ?? mainImage(p)) : ""} alt="" />
                    <div>
                      {p ? <Link to={productUrl(p)} onClick={() => cart.setOpen(false)}>{displayName(p)}</Link> : <span>{it.name}</span>}
                      <small>{money(it.price)}</small>
                      <div className="qty qty--sm">
                        <button onClick={() => cart.setQty(it.id, it.quantity - 1)} aria-label="Një më pak"><IMinus size={14} /></button>
                        <span>{it.quantity}</span>
                        <button onClick={() => cart.setQty(it.id, it.quantity + 1)} disabled={it.quantity >= it.stock} aria-label="Një më shumë"><IPlus size={14} /></button>
                      </div>
                    </div>
                    <div className="cd__r">
                      <strong>{money(it.price * it.quantity)}</strong>
                      <button className="link-u" onClick={() => cart.remove(it.id)}>Hiq</button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <footer className="cd__foot">
              <dl>
                <div><dt>Nëntotali</dt><dd>{money(cart.subtotal)}</dd></div>
                <div><dt>Transporti</dt><dd>Llogaritet në arkë sipas zonës</dd></div>
                <div><dt>Pagesa</dt><dd>Me para në dorëzim</dd></div>
              </dl>
              <a className={`btn btn--red btn--block ${left > 0 ? "is-disabled" : ""}`} href={left > 0 ? undefined : storeUrl(ROUTES.checkout)} aria-disabled={left > 0}>
                Përfundo porosinë <IArrow />
              </a>
              {!isOnLiveDomain() && <p className="cd__note">Arka dhe llogaria përdorin sistemin ekzistues të joracenter.com. Shporta kalon atje automatikisht kur kjo faqe publikohet në të njëjtin domen.</p>}
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
