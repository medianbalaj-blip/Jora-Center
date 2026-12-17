import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useCatalog, categoryUrl } from "../lib/catalog";
import { useCart } from "../lib/cart";
import { CONTACT, ROUTES, storeUrl } from "../lib/site";
import { gsap, lockScroll, prefersReduced, getLenis } from "../lib/motion";
import { Logo } from "./Logo";
import { IBag, IHeart, ISearch, IUser, IMenu, IClose, IPhone, IArrow } from "./Icons";

export function Nav({ onSearch }: { onSearch: () => void }) {
  const { categories, byId } = useCatalog();
  const cart = useCart();
  const loc = useLocation();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [hoverCat, setHoverCat] = useState(0);
  const [menu, setMenu] = useState(false);
  const megaT = useRef<number>(0);
  const menuEl = useRef<HTMLDivElement>(null);
  const bagEl = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = 0;
    const on = () => {
      const y = getLenis()?.scroll ?? window.scrollY;
      setScrolled(y > 24);
      if (y > 300 && y > last + 4) setHidden(true); else if (y < last - 4 || y < 300) setHidden(false);
      last = y;
    };
    const lenis = getLenis();
    if (lenis) lenis.on("scroll", on); else window.addEventListener("scroll", on, { passive: true });
    return () => { if (lenis) lenis.off("scroll", on); else window.removeEventListener("scroll", on); };
  }, []);

  useEffect(() => { setMenu(false); setMega(false); }, [loc.pathname]);
  useEffect(() => { lockScroll(menu); }, [menu]);

  // bag wiggle whenever something is added
  useEffect(() => {
    if (!cart.pulse || !bagEl.current || prefersReduced()) return;
    gsap.fromTo(bagEl.current, { rotate: -16, scale: 1.25 }, { rotate: 0, scale: 1, duration: 0.9, ease: "elastic.out(1.2, 0.35)" });
  }, [cart.pulse]);

  useEffect(() => {
    if (!menu || !menuEl.current || prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".mm__bg", { clipPath: "circle(0% at 92% 4%)" }, { clipPath: "circle(150% at 92% 4%)", duration: 1, ease: "expo.inOut" });
      gsap.from(".mm__big a", { yPercent: 120, rotate: 4, stagger: 0.06, duration: 1, delay: 0.35 });
      gsap.from(".mm__cats a, .mm__foot > *", { y: 30, opacity: 0, stagger: 0.03, duration: 0.8, delay: 0.55 });
    }, menuEl);
    return () => ctx.revert();
  }, [menu]);

  const openMega = () => { window.clearTimeout(megaT.current); setMega(true); };
  const closeMega = () => { megaT.current = window.setTimeout(() => setMega(false), 160); };
  const hc = categories[hoverCat];
  const preview = hc ? hc.showcase.map((id) => byId.get(id)).filter(Boolean) : [];

  return (
    <>
      <a className="skip" href="#main">Kalo te përmbajtja</a>
      <div className="topbar">
        <span>Dërgesë në të gjithë Kosovën, pagesë me para në dorëzim</span>
        <span className="topbar__r">
          <a href={CONTACT.phoneHref}><IPhone size={14} /> {CONTACT.phone}</a>
          <span>Dyqanet: Komoran, Sllatinë</span>
        </span>
      </div>
      <header className={`nav ${hidden && !mega && !menu ? "is-hidden" : ""} ${scrolled ? "is-scrolled" : ""} ${mega ? "is-mega" : ""}`} onMouseLeave={closeMega}>
        <div className="nav__bar">
          <Link to="/" className="nav__logo" aria-label="Jora Center, kryefaqja"><Logo tagline={false} /></Link>
          <nav className="nav__links" aria-label="Kryesore">
            <button className={`nav__link ${loc.pathname.startsWith("/produktet") ? "is-on" : ""}`} aria-expanded={mega} onMouseEnter={openMega} onFocus={openMega} onClick={() => setMega((m) => !m)}>
              Produktet <span className="nav__chev" aria-hidden>+</span>
            </button>
            <NavLink to="/oferta" className="nav__link" onMouseEnter={closeMega}>Ofertat</NavLink>
            <NavLink to="/jora-center-card" className="nav__link" onMouseEnter={closeMega}>Jora Card</NavLink>
            <NavLink to="/rreth-nesh" className="nav__link" onMouseEnter={closeMega}>Rreth nesh</NavLink>
          </nav>
          <div className="nav__tools">
            <button className="nav__search" onClick={onSearch} data-cursor="Kërko">
              <ISearch size={18} /><span>Kërko produkte</span><kbd>Ctrl K</kbd>
            </button>
            <button className="nav__icon nav__icon--s" onClick={onSearch} aria-label="Kërko"><ISearch /></button>
            <Link to="/te-preferuarat" className="nav__icon" aria-label={`Të preferuarat (${cart.favs.length})`}>
              <IHeart />{cart.favs.length > 0 && <b className="nav__badge nav__badge--soft">{cart.favs.length}</b>}
            </Link>
            <a href={storeUrl(ROUTES.login)} className="nav__icon nav__icon--acct" aria-label="Llogaria"><IUser /></a>
            <button ref={bagEl} className="nav__icon nav__bag" onClick={() => cart.setOpen(true)} aria-label={`Shporta, ${cart.count} produkte`} data-cart-target>
              <IBag />{cart.count > 0 && <b className="nav__badge" key={cart.count}>{cart.count}</b>}
            </button>
            <button className="nav__icon nav__burger" onClick={() => setMenu(true)} aria-label="Hap menunë" aria-expanded={menu}><IMenu /></button>
          </div>
        </div>

        <div className="mega" onMouseEnter={openMega} aria-hidden={!mega}>
          <div className="mega__in">
            <ul className="mega__list">
              {categories.map((c, i) => (
                <li key={c.slug} onMouseEnter={() => setHoverCat(i)}>
                  <Link to={categoryUrl(c.slug)} className={i === hoverCat ? "is-on" : ""} tabIndex={mega ? 0 : -1} onFocus={() => setHoverCat(i)}>
                    <small>{c.aisle}</small><span>{c.name}</span><em>{c.count}</em>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mega__preview" key={hoverCat}>
              {hc && <p className="mega__tag">{hc.tag}</p>}
              <div className="mega__cuts">
                {preview.map((p, i) => p && <img key={p.id} src={p.cut ?? p.images[0]} alt="" style={{ ["--i" as string]: i }} />)}
              </div>
            </div>
            <div className="mega__side">
              <Link to="/produktet" tabIndex={mega ? 0 : -1} className="mega__all">Të gjitha produktet <IArrow /></Link>
              <Link to="/oferta" tabIndex={mega ? 0 : -1}>Ofertat e javës</Link>
              <Link to="/te-preferuarat" tabIndex={mega ? 0 : -1}>Të preferuarat</Link>
            </div>
          </div>
        </div>
      </header>

      {menu && (
        <div className="mm" ref={menuEl} role="dialog" aria-modal="true" aria-label="Menuja">
          <div className="mm__bg" />
          <div className="mm__in">
            <div className="mm__head">
              <Link to="/" aria-label="Kryefaqja"><Logo tagline={false} className="logo--white" /></Link>
              <button className="nav__icon" onClick={() => setMenu(false)} aria-label="Mbyll menunë"><IClose /></button>
            </div>
            <nav className="mm__big">
              <span><Link to="/produktet">Produktet</Link></span>
              <span><Link to="/oferta">Ofertat</Link></span>
              <span><Link to="/jora-center-card">Jora Card</Link></span>
              <span><Link to="/rreth-nesh">Rreth nesh</Link></span>
              <span><Link to="/karriera">Karriera</Link></span>
            </nav>
            <div className="mm__cats">
              {categories.map((c) => <Link key={c.slug} to={categoryUrl(c.slug)}><small>{c.aisle}</small> {c.name}</Link>)}
            </div>
            <div className="mm__foot">
              <a href={CONTACT.phoneHref}><IPhone size={16} /> {CONTACT.phone}</a>
              <a href={storeUrl(ROUTES.login)}><IUser size={16} /> Llogaria</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
