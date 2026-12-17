import { Link } from "react-router-dom";
import { useCatalog, categoryUrl } from "../lib/catalog";
import { CONTACT, STORES, ROUTES, storeUrl } from "../lib/site";
import { useGsap, gsap, scrollToTop } from "../lib/motion";
import { IArrowUp, IFacebook, IInstagram, ITiktok, IPhone, IMail, IArrow } from "./Icons";
import { Logo } from "./Logo";

const WORD = "JORA CENTER";

export function Footer() {
  const { categories } = useCatalog();
  const ref = useGsap<HTMLElement>(({ reduced }) => {
    if (reduced) return;
    gsap.from(".ft__giant .ch", {
      yPercent: 110, rotate: (i) => (i % 2 ? 8 : -8), stagger: { each: 0.035, from: "center" }, ease: "none",
      scrollTrigger: { trigger: ".ft__giant", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
    });
    gsap.from(".ft__cta-t .sw", { yPercent: 110, stagger: 0.05, duration: 1.2, scrollTrigger: { trigger: ".ft__cta", start: "top 85%", once: true } });
  });
  return (
    <footer className="ft" ref={ref} data-cursor-dark>
      <div className="wrap ft__cta">
        <h2 className="ft__cta-t">
          {"Gjithçka që ju nevojitet, në një vend të vetëm.".split(" ").map((w, i) => <span className="mw" key={i}><span className="sw">{w}</span></span>)}
        </h2>
        <div className="ft__cta-b">
          <Link to="/produktet" className="btn btn--white magnetic">Zbulo produktet <IArrow /></Link>
          <a href={CONTACT.phoneHref} className="btn btn--ghost-w magnetic"><IPhone /> {CONTACT.phone}</a>
        </div>
      </div>

      <div className="wrap ft__grid">
        <div className="ft__brand">
          <Logo className="logo--white" />
          <p>Elektronikë, pajisje shtëpiake, mjete dhe gjithçka për shtëpinë, me dërgesë në të gjithë Kosovën.</p>
          <div className="ft__social">
            <a href={CONTACT.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><IFacebook /></a>
            <a href={CONTACT.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><IInstagram /></a>
            <a href={CONTACT.social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><ITiktok /></a>
          </div>
        </div>
        <nav className="ft__col" aria-label="Kategoritë">
          <h3>Produktet</h3>
          {categories.map((c) => <Link key={c.slug} to={categoryUrl(c.slug)}>{c.name}</Link>)}
          <Link to="/produktet">Të gjitha produktet</Link>
        </nav>
        <nav className="ft__col" aria-label="Jora Center">
          <h3>Jora Center</h3>
          <Link to="/oferta">Ofertat dhe fletushkat</Link>
          <Link to="/jora-center-card">Jora Center Card</Link>
          <Link to="/rreth-nesh">Rreth nesh</Link>
          <Link to="/karriera">Punë në Jora Center</Link>
        </nav>
        <nav className="ft__col" aria-label="Llogaria dhe ndihma">
          <h3>Llogaria dhe ndihma</h3>
          <a href={storeUrl(ROUTES.login)}>Hyrje</a>
          <a href={storeUrl(ROUTES.orders)}>Porositë e mia</a>
          <Link to="/politika-dergesave">Dërgesa</Link>
          <Link to="/politika-kthimit">Kthimet dhe rimbursimi</Link>
          <a href={storeUrl(ROUTES.privacy)}>Politika e privatësisë</a>
        </nav>
        <div className="ft__col">
          <h3>Na kontaktoni</h3>
          <a href={CONTACT.phoneHref}><IPhone size={15} /> {CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`}><IMail size={15} /> {CONTACT.email}</a>
          <p className="ft__small">{CONTACT.supportHours}<br />{CONTACT.sunday}</p>
          {STORES.map((s) => <a key={s.name} href={s.map} target="_blank" rel="noopener noreferrer" className="ft__store"><strong>{s.name}</strong><span>{s.where}</span></a>)}
        </div>
      </div>

      <div className="ft__giant" aria-hidden>
        {WORD.split("").map((c, i) => <span className="ch" key={i}>{c === " " ? " " : c}</span>)}
      </div>

      <div className="wrap ft__bottom">
        <span>© {new Date().getFullYear()} {CONTACT.company}. Të gjitha të drejtat e rezervuara.</span>
        <span className="ft__apps">
          <a href={CONTACT.apps.ios} target="_blank" rel="noopener noreferrer">App Store</a>
          <a href={CONTACT.apps.android} target="_blank" rel="noopener noreferrer">Google Play</a>
        </span>
        <button className="ft__top" onClick={() => scrollToTop(false)}>
          Lart <IArrowUp size={16} />
        </button>
      </div>
    </footer>
  );
}
