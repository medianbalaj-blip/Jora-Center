import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCatalog, categoryUrl, displayName, stockLabel, mainImage } from "../lib/catalog";
import { useCart } from "../lib/cart";
import { Page } from "../components/Page";
import { Price } from "../components/Price";
import { flyToCart } from "../components/flyToCart";
import { IHeart, IMinus, IPlus, ITruck, ICash, IReturn, IArrow } from "../components/Icons";
import { Rail } from "../sections/Rail";
import { gsap, prefersReduced, isTouch, whenUncovered } from "../lib/motion";
import NotFound from "./NotFound";

/** Splits the catalogue description into a lead line and "Label: text" feature rows. */
function parseDesc(desc: string) {
  const lines = desc.split("\n").map((l) => l.trim()).filter(Boolean);
  const feats: { k: string; v: string }[] = [], text: string[] = [];
  lines.forEach((l) => { const m = l.match(/^([^:]{2,40}):\s*(.+)$/); if (m) feats.push({ k: m[1], v: m[2] }); else text.push(l); });
  return { text, feats };
}

export default function Product() {
  const { slug } = useParams();
  const { bySlug, catBySlug, products, ready } = useCatalog();
  const cart = useCart();
  const p = slug ? bySlug.get(slug) : undefined;
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLImageElement>(null);

  useEffect(() => { setImg(0); setQty(1); }, [slug]);
  useEffect(() => {
    if (!stage.current || prefersReduced()) return;
    const el = stage.current.querySelector(".pd__main");
    // transform + opacity only (a blur filter repaints every frame); waits for the curtain
    if (!el) return;
    let tw: gsap.core.Tween | undefined;
    const cancel = whenUncovered(() => { tw = gsap.fromTo(el, { opacity: 0, scale: 1.12, yPercent: 4 }, { opacity: 1, scale: 1, yPercent: 0, duration: 1.1 }); });
    return () => { cancel(); tw?.kill(); };
  }, [img, slug]);

  if (!ready) return <div className="page pd-skel wrap" aria-busy="true" />;
  if (!p) return <NotFound />;
  const c = catBySlug.get(p.cat);
  const { text, feats } = parseDesc(p.desc || "");
  const imgs = p.images.length ? p.images : [mainImage(p)];
  const related = products.filter((x) => x.cat === p.cat && x.id !== p.id).sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 12);
  const inCart = cart.qtyOf(p.id);
  const maxAdd = Math.max(0, p.stock - inCart);

  const onZoom = (e: React.PointerEvent) => {
    if (isTouch() || !zoom.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    zoom.current.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };
  const add = () => {
    if (!maxAdd) return;
    if (cart.add(p, Math.min(qty, maxAdd))) {
      flyToCart(stage.current?.querySelector(".pd__main") ?? null, p.cut ?? imgs[0]);
      setAdded(true); setTimeout(() => setAdded(false), 1800);
    }
  };

  return (
    <Page title={`${displayName(p)} | Jora Center`} description={(text[0] || displayName(p)).slice(0, 155)} deps={[slug]} className="pd">
      <div className="wrap pd__crumbs" data-reveal="fade">
        <Link to="/">Kryefaqja</Link><span>/</span><Link to="/produktet">Produktet</Link><span>/</span>{c && <><Link to={categoryUrl(c.slug)}>{c.name}</Link><span>/</span></>}<b>{displayName(p)}</b>
      </div>
      <div className="wrap pd__grid">
        <div className="pd__gallery" ref={stage}>
          <div className="pd__stage" onPointerMove={onZoom} data-cursor="Zmadho">
            <img ref={zoom} key={imgs[img]} className="pd__main" src={imgs[img]} alt={displayName(p)} />
          </div>
          {imgs.length > 1 && (
            <div className="pd__thumbs" data-reveal="tilt" role="tablist" aria-label="Fotot e produktit">
              {imgs.map((s, i) => <button key={s} role="tab" aria-selected={i === img} className={i === img ? "is-on" : ""} onClick={() => setImg(i)}><img src={s} alt={`Foto ${i + 1}`} loading="lazy" /></button>)}
            </div>
          )}
        </div>
        <div className="pd__info">
          {c && <Link to={categoryUrl(c.slug)} className="kicker" data-reveal="fade">{c.name}</Link>}
          <h1 className="pd__title" data-reveal="lines">{displayName(p)}</h1>
          <div className="pd__price" data-reveal="up" data-delay="0.15"><Price value={p.price} /></div>
          <p data-reveal="fade" data-delay="0.25" className={`pd__stock ${p.stock <= 0 ? "is-out" : p.stock <= 5 ? "is-low" : ""}`}><i />{stockLabel(p)}</p>
          {text.length > 0 && <p className="pd__lead" data-reveal="fade">{text.join(" ")}</p>}
          <div className="pd__buy" data-reveal="up" data-delay="0.3">
            <div className="qty">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Një më pak" disabled={qty <= 1}><IMinus /></button>
              <span aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(maxAdd || 1, q + 1))} aria-label="Një më shumë" disabled={qty >= maxAdd}><IPlus /></button>
            </div>
            <button className={`btn btn--red btn--lg pd__add ${added ? "is-added" : ""}`} onClick={add} disabled={!maxAdd}>
              {p.stock <= 0 ? "Jashtë stokut" : !maxAdd ? "E gjitha sasia është në shportë" : added ? "U shtua në shportë" : "Shto në shportë"}
            </button>
            <button className={`pd__fav ${cart.isFav(p.id) ? "is-on" : ""}`} onClick={() => cart.toggleFav(p.id)} aria-pressed={cart.isFav(p.id)} aria-label="Shto te të preferuarat"><IHeart filled={cart.isFav(p.id)} /></button>
          </div>
          {inCart > 0 && <p className="pd__incart">{inCart} copë në shportë.</p>}
          <ul className="pd__perks" data-reveal="stagger">
            <li><ITruck size={22} /><span><b>Dërgesë në të gjithë Kosovën.</b> Zakonisht 2–5 ditë, me partnerë të autorizuar.</span></li>
            <li><ICash size={22} /><span><b>Pagesë me para në dorëzim.</b> Paguani kur e merrni paketën.</span></li>
            <li><IReturn size={22} /><span><b>Kthim i thjeshtë.</b> Për produkt të dëmtuar ose të gabuar, njoftoni brenda 24 orëve.</span></li>
          </ul>
          {feats.length > 0 && (
            <dl className="pd__feats">
              {feats.map((f) => <div key={f.k} data-reveal="fade"><dt>{f.k}</dt><dd>{f.v}</dd></div>)}
            </dl>
          )}
          <details className="pd__acc">
            <summary>Dërgesa, kthimi dhe rimbursimi</summary>
            <p>Dërgojmë në të gjithë Kosovën përmes partnerëve të autorizuar, zakonisht 2–5 ditë. Tarifa shfaqet në arkë para konfirmimit.</p>
            <p>Paguani me para në dorë kur e merrni paketën. Kontrollojeni porosinë në momentin e pranimit.</p>
            <p>Nëse produkti mbërrin i dëmtuar, me defekt ose nuk përputhet me porosinë, na njoftoni brenda 24 orëve. Pas verifikimit e zëvendësojmë ose e rimbursojmë, pa kosto transporti.</p>
            <p>Porosia mund të anulohet para se të nisë për dorëzim. Rimbursimi përpunohet brenda 5 ditëve pune.</p>
            <Link to="/politika-kthimit" className="link-arrow">Politika e plotë <IArrow /></Link>
          </details>
          {p.ean && <p className="pd__ean">EAN {p.ean}</p>}
        </div>
      </div>
      {related.length > 0 && c && <Rail title={`Të ngjashme në ${c.name}`} products={related} cta={{ to: categoryUrl(c.slug), label: `Shiko të gjitha` }} />}
    </Page>
  );
}
