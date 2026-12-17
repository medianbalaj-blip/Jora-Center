import { CARD, CONTACT, ROUTES, storeUrl } from "../lib/site";
import { Page } from "../components/Page";
import { JoraCard } from "../components/JoraCard";
import { IArrow } from "../components/Icons";

export default function CardPage() {
  return (
    <Page title="Jora Center Card | Pikë dhe shpërblime ekskluzive" description={CARD.lead} className="cardp">
      <section className="cp__hero" data-cursor-dark>
        <div className="wrap cp__grid">
          <div>
            <p className="kicker kicker--w" data-reveal="fade">Jora Center Card</p>
            <h1 className="cp__t" data-reveal="chars">Jora Center ju shpërblen.</h1>
            <p className="cp__lead" data-reveal="fade" data-delay="0.3">{CARD.lead}</p>
            <div className="cp__btns" data-reveal="fade" data-delay="0.45">
              <a href={storeUrl(ROUTES.register)} className="btn btn--white btn--lg magnetic">Krijoni llogari falas <IArrow /></a>
              <a href={storeUrl(ROUTES.login)} className="btn btn--ghost-w btn--lg">Kam llogari, kyçu</a>
            </div>
          </div>
          <div className="cp__stage" data-reveal="scale"><JoraCard /></div>
        </div>
      </section>
      <section className="wrap cp__perks" aria-labelledby="cp-p">
        <h2 id="cp-p" className="h-sec" data-reveal="lines">Çfarë fitoni</h2>
        <ul data-reveal="stagger">
          {CARD.perks.map((p, i) => <li key={p.t}><span>{String(i + 1).padStart(2, "0")}</span><strong>{p.t}</strong><p>{p.d}</p></li>)}
        </ul>
      </section>
      <section className="wrap cp__app">
        <div className="cp__appimg" data-reveal="img" data-speed="0.12"><img src="/media/brand/hero-app.webp" alt="Aplikacioni Jora Center me kartelën digjitale" loading="lazy" /></div>
        <div>
          <h2 className="h-sec" data-reveal="lines">Kartelë digjitale</h2>
          <p data-reveal="fade">{CARD.body}</p>
          <p data-reveal="fade">{CARD.app}</p>
          <ol className="cp__steps" data-reveal="tilt">{CARD.steps.map((s, i) => <li key={s}><b>{i + 1}</b>{s}</li>)}</ol>
          <div className="cp__btns">
            <a href={CONTACT.apps.ios} target="_blank" rel="noopener noreferrer" className="btn btn--red magnetic">App Store</a>
            <a href={CONTACT.apps.android} target="_blank" rel="noopener noreferrer" className="btn btn--line magnetic">Google Play</a>
          </div>
        </div>
      </section>
    </Page>
  );
}
