import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCatalog, money, productUrl, displayName, categoryUrl, mainImage } from "../lib/catalog";
import { gsap, lockScroll, prefersReduced } from "../lib/motion";
import { IClose, ISearch, IArrow } from "./Icons";

export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products, categories, catBySlug } = useCatalog();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    setTimeout(() => input.current?.focus(), 50);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    if (!prefersReduced() && root.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo(".srch__panel", { yPercent: -100 }, { yPercent: 0, duration: 0.9, ease: "expo.inOut" });
        gsap.from(".srch__row > *, .srch__chips a", { y: 30, opacity: 0, stagger: 0.04, duration: 0.8, delay: 0.4 });
      }, root);
      return () => { window.removeEventListener("keydown", esc); ctx.revert(); };
    }
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);

  const results = useMemo(() => {
    const t = fold(q.trim());
    if (t.length < 2) return [];
    const words = t.split(/\s+/);
    return products
      .map((p) => { const hay = fold(`${p.title} ${p.name} ${p.ean} ${catBySlug.get(p.cat)?.name ?? ""}`); const ok = words.every((w) => hay.includes(w)); return ok ? { p, s: fold(p.title).startsWith(t) ? 2 : 1 } : null; })
      .filter(Boolean)
      .sort((a, b) => b!.s - a!.s || b!.p.stock - a!.p.stock)
      .slice(0, 12)
      .map((r) => r!.p);
  }, [q, products, catBySlug]);

  if (!open) return null;
  return (
    <div className="srch" ref={root} role="dialog" aria-modal="true" aria-label="Kërko produkte" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="srch__panel">
        <div className="wrap">
          <div className="srch__row">
            <ISearch size={30} />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Çfarë po kërkoni sot?" aria-label="Kërko produkte" />
            <button onClick={onClose} className="srch__x" aria-label="Mbyll kërkimin"><IClose size={28} /></button>
          </div>
          {q.trim().length < 2 ? (
            <div className="srch__chips">
              <p>Shfletoni sipas kategorisë</p>
              {categories.map((c) => <Link key={c.slug} to={categoryUrl(c.slug)} onClick={onClose}>{c.name} <small>{c.count}</small></Link>)}
            </div>
          ) : results.length === 0 ? (
            <p className="srch__none">Asnjë produkt për “{q}”. Provoni një fjalë më të shkurtër ose shfletoni kategoritë.</p>
          ) : (
            <ul className="srch__res">
              {results.map((p, i) => (
                <li key={p.id} style={{ ["--i" as string]: i }}>
                  <Link to={productUrl(p)} onClick={onClose}>
                    <img src={p.cut ?? mainImage(p)} alt="" loading="lazy" />
                    <span><strong>{displayName(p)}</strong><small>{catBySlug.get(p.cat)?.name}</small></span>
                    <em>{money(p.price)}</em><IArrow />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
