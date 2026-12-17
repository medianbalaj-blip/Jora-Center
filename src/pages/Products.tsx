import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useCatalog, categoryUrl } from "../lib/catalog";
import { Page, PageHead } from "../components/Page";
import { ProductCard } from "../components/ProductCard";
import { Marquee } from "../components/Marquee";
import { fold } from "../components/Search";
import { gsap, Flip, prefersReduced, ScrollTrigger, whenUncovered } from "../lib/motion";
import NotFound from "./NotFound";

const SORTS = [
  { v: "rec", l: "Të rekomanduara" },
  { v: "asc", l: "Çmimi: nga i ulëti te i larti" },
  { v: "desc", l: "Çmimi: nga i larti te i ulëti" },
  { v: "az", l: "Emri A–Z" },
];
const PAGE = 24;

export default function Products() {
  const { cat } = useParams();
  const { products, categories, catBySlug, byId, ready } = useCatalog();
  const [sp, setSp] = useSearchParams();
  const [shown, setShown] = useState(PAGE);
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const c = cat ? catBySlug.get(cat) : undefined;
  const sort = sp.get("rendit") ?? "rec";
  const stock = sp.get("stok") === "1";
  const q = sp.get("q") ?? "";

  const list = useMemo(() => {
    let l = products.filter((p) => !cat || p.cat === cat);
    if (stock) l = l.filter((p) => p.stock > 0);
    const t = fold(q.trim());
    if (t) l = l.filter((p) => fold(`${p.title} ${p.name} ${p.ean}`).includes(t));
    const s = [...l];
    if (sort === "asc") s.sort((a, b) => a.price - b.price);
    else if (sort === "desc") s.sort((a, b) => b.price - a.price);
    else if (sort === "az") s.sort((a, b) => a.title.localeCompare(b.title, "sq"));
    else s.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || Number(!!b.cut) - Number(!!a.cut));
    return s;
  }, [products, cat, stock, q, sort]);

  const set = (k: string, v: string | null) => {
    if (grid.current && !prefersReduced()) flipState.current = Flip.getState(grid.current.querySelectorAll(".pg__cell"));
    const n = new URLSearchParams(sp);
    if (v === null || v === "") n.delete(k); else n.set(k, v);
    setSp(n, { replace: true });
    setShown(PAGE);
  };

  useLayoutEffect(() => {
    const st = flipState.current;
    if (!st || !grid.current) return;
    flipState.current = null;
    Flip.from(st, { duration: 0.8, ease: "expo.inOut", absolute: true, stagger: 0.01, scale: true, onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.2 }), onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.6, duration: 0.4 }) });
  }, [list]);

  // stagger in new cells when "more" loads
  useLayoutEffect(() => {
    if (!grid.current || prefersReduced()) return;
    const cells = Array.from(grid.current.querySelectorAll<HTMLElement>(".pg__cell:not(.is-in)"));
    cells.forEach((el) => el.classList.add("is-in"));
    let b: ScrollTrigger[] = [];
    // wait for the curtain, or the first row animates unseen behind it
    const cancel = whenUncovered(() => {
      gsap.set(cells, { opacity: 0 }); // hidden only once motion is running, so no-JS keeps them visible
      b = ScrollTrigger.batch(cells, { start: "top 95%", once: true, onEnter: (els) => gsap.fromTo(els, { y: 80, opacity: 0, rotateX: -25, transformPerspective: 1000 }, { y: 0, opacity: 1, rotateX: 0, stagger: 0.06, duration: 1.1, ease: "expo.out", overwrite: true }) });
    });
    return () => { cancel(); b.forEach((t) => t.kill()); };
  }, [shown, list, ready]);

  if (ready && cat && !c) return <NotFound />;
  const showcase = c ? c.showcase.map((id) => byId.get(id)).filter(Boolean) : [];
  const title = c ? c.name : "Të gjitha produktet";

  return (
    <Page title={`${title} | Jora Center`} description={c ? `${c.name}: ${c.tag}. ${c.count} produkte me dërgesë në të gjithë Kosovën.` : undefined} deps={[ready, cat]} className="products">
      <div className={`pghero ${c ? "pghero--cat" : ""}`}>
        {c && <span className="pghero__num" aria-hidden data-speed="0.3">{c.aisle}</span>}
        <PageHead kicker={c ? `Reparti ${c.aisle}` : "Dyqani online"} title={title} big
          lead={c ? c.tag : "Gjithçka që kemi online sot, me çmimin dhe stokun aktual."}
          aside={c && showcase.length > 0 ? <div className="pghero__cuts">{showcase.map((p, i) => p && <img key={p.id} src={p.cut ?? p.images[0]} alt="" style={{ ["--i" as string]: i }} />)}</div> : undefined} />
      </div>
      <Marquee className="mq--cats" speed={50}>
        {categories.map((x) => <span key={x.slug}>{x.name}<i>✦</i></span>)}
      </Marquee>

      <div className="wrap pg">
        <div className="pg__bar">
          <nav className="pg__chips" aria-label="Kategoritë">
            <Link to="/produktet" className={!cat ? "is-on" : ""}>Të gjitha <small>{products.length}</small></Link>
            {categories.map((x) => <Link key={x.slug} to={categoryUrl(x.slug)} className={cat === x.slug ? "is-on" : ""}>{x.name} <small>{x.count}</small></Link>)}
          </nav>
          <div className="pg__tools">
            <input type="search" placeholder="Kërko në listë" value={q} onChange={(e) => set("q", e.target.value)} aria-label="Kërko në listë" />
            <label className="pg__toggle"><input type="checkbox" checked={stock} onChange={(e) => set("stok", e.target.checked ? "1" : null)} /><span>Vetëm në stok</span></label>
            <select value={sort} onChange={(e) => set("rendit", e.target.value === "rec" ? null : e.target.value)} aria-label="Rendit">
              {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
            </select>
          </div>
        </div>
        <p className="pg__count" aria-live="polite"><b>{list.length}</b> produkte</p>
        {list.length === 0 ? (
          <div className="pg__empty"><strong>Asnjë produkt nuk përputhet</strong><p>Hiqni një filtër ose provoni një fjalë tjetër kërkimi.</p></div>
        ) : (
          <div className="pg__grid" ref={grid}>
            {list.slice(0, shown).map((p, i) => <div className="pg__cell" key={p.id} data-flip-id={p.id}><ProductCard p={p} eager={i < 4} /></div>)}
          </div>
        )}
        {shown < list.length && (
          <div className="pg__more">
            <span>{Math.min(shown, list.length)} nga {list.length}</span>
            <div className="pg__morebar"><i style={{ transform: `scaleX(${shown / list.length})` }} /></div>
            <button className="btn btn--line magnetic" onClick={() => setShown((s) => s + PAGE)}>Shfaq më shumë</button>
          </div>
        )}
      </div>
    </Page>
  );
}
