import { ABOUT, OFFERINGS, CAREERS } from "../lib/site";
import { useCatalog } from "../lib/catalog";
import { Page, PageHead } from "../components/Page";
import { Stores } from "../sections/Stores";
import { useGsap, gsap, SplitText } from "../lib/motion";
import { Link } from "react-router-dom";
import { IArrow } from "../components/Icons";

export default function About() {
  const { products, categories, ready } = useCatalog();
  const lead = useGsap<HTMLParagraphElement>(({ scope, reduced }) => {
    if (reduced) return;
    const s = SplitText.create(scope, { type: "words" });
    gsap.fromTo(s.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: scope, start: "top 80%", end: "bottom 45%", scrub: true } });
    return () => s.revert();
  });
  return (
    <Page title="Rreth nesh | Jora Center" description={ABOUT.short} deps={[ready]} className="about">
      <PageHead kicker="Rreth nesh" title="Gjithçka që ju nevojitet, në një vend të vetëm." big />
      <div className="wrap ab__hero" data-reveal="img"><img className="img-inner" src="/media/brand/store-hero.webp" alt="Hyrja e Jora Center me parkingun para dyqanit" /></div>
      <section className="wrap ab__lead"><p ref={lead}>{ABOUT.lead}</p></section>
      <section className="wrap ab__facts">
        <dl data-reveal="stagger">
          <div><dt>Dyqane</dt><dd data-count="2">2</dd><span>Komoran dhe Sllatinë e Madhe</span></div>
          <div><dt>Produkte online</dt><dd data-count={products.length}>{products.length}</dd><span>me çmimin dhe stokun aktual</span></div>
          <div><dt>Kategori</dt><dd data-count={categories.length}>{categories.length}</dd><span>nga elektronika te lodrat</span></div>
        </dl>
      </section>
      <section className="wrap ab__offer" aria-labelledby="ab-o">
        <h2 id="ab-o" className="h-sec" data-reveal="lines">Çfarë ofrojmë</h2>
        <ul data-reveal="stagger">
          {OFFERINGS.map((o, i) => <li key={o.t}><span>{String(i + 1).padStart(2, "0")}</span><strong>{o.t}</strong><p>{o.d}</p></li>)}
        </ul>
      </section>
      <Stores heading={false} />
      <section className="wrap ab__jobs">
        <h2 className="h-sec" data-reveal="lines">Punë në Jora Center</h2>
        <p data-reveal="fade">{CAREERS.cta}</p>
        <Link to="/karriera" className="btn btn--red magnetic">Shiko pozitat <IArrow /></Link>
      </section>
    </Page>
  );
}
