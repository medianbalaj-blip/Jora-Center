import { useCatalog } from "../lib/catalog";
import { FLYERS, currentFlyer, flyerCover, flyerPdf, isRunning } from "../lib/site";
import { Page, PageHead } from "../components/Page";
import { ProductCard } from "../components/ProductCard";
import { IArrowUp } from "../components/Icons";

export default function OffersPage() {
  const { collection, ready } = useCatalog();
  const f = currentFlyer();
  const live = isRunning(f);
  const offers = collection("weeklyOffers");
  const past = FLYERS.filter((x) => x.id !== f.id);
  return (
    <Page title="Ofertat e javës | Jora Center" description="Fletushka e re çdo javë, në Komoran dhe Sllatinë. Sasitë janë të kufizuara." deps={[ready]} className="offers">
      <PageHead kicker="Ofertat e javës" title="Ofertat e javës" big lead="Fletushka e re çdo javë, në Komoran dhe Sllatinë. Sasitë janë të kufizuara." />
      <section className="wrap ofp__now">
        <a href={flyerPdf(f)} target="_blank" rel="noopener noreferrer" className="ofp__cover" data-reveal="img" data-cursor="Hap">
          <img src={flyerCover(f)} alt={`Fletushka: ${f.title}, ${f.label}`} />
        </a>
        <div className="ofp__info">
          <span className={`of__pill ${live ? "is-live" : ""}`} data-reveal="fade">{live ? "Aktive tani" : "Fletushka e fundit"}</span>
          <h2 className="h-sec" data-reveal="lines">{f.title}</h2>
          <p className="ofp__date" data-reveal="fade">{f.label}</p>
          <p data-reveal="fade">{f.note}</p>
          <a href={flyerPdf(f)} target="_blank" rel="noopener noreferrer" className="btn btn--red btn--lg magnetic">Hap fletushkën <IArrowUp /></a>
        </div>
      </section>
      {offers.length > 0 && (
        <section className="wrap ofp__list" aria-labelledby="ofp-o">
          <h2 id="ofp-o" className="h-sub" data-reveal="lines">Nga ofertat e javës</h2>
          <p className="ofp__lead" data-reveal="fade">Produkte të përzgjedhura nga dyqani, me çmime që ndryshojnë çdo javë. Sasitë janë të kufizuara.</p>
          <div className="pg__grid" data-reveal="stagger">{offers.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
      <section className="wrap ofp__arch" aria-labelledby="ofp-a">
        <h2 id="ofp-a" className="h-sub" data-reveal="lines">Fletushkat e mëparshme</h2>
        <div className="ofp__grid" data-reveal="stagger">
          {past.map((x) => (
            <a key={x.id} href={flyerPdf(x)} target="_blank" rel="noopener noreferrer" className="ofp__item" data-cursor="Hap">
              <div className="ofp__img"><img src={flyerCover(x)} alt={`Fletushka: ${x.title}`} loading="lazy" /></div>
              <strong>{x.title}</strong><span>{x.label}</span>
            </a>
          ))}
        </div>
      </section>
    </Page>
  );
}
