import { CAREERS, CONTACT, storeUrl } from "../lib/site";
import { Page, PageHead } from "../components/Page";
import { IArrowUp } from "../components/Icons";

export default function Careers() {
  return (
    <Page title="Karriera | Jora Center" description={CAREERS.cta} className="careers">
      <PageHead kicker="Karriera" title="Punë në Jora Center" big lead={CAREERS.intro} />
      <section className="wrap cr">
        <p className="cr__note" data-reveal="fade">Aplikoni për njërën nga këto pozita në njërin nga dyqanet tona.</p>
        <ul className="cr__list" data-reveal="stagger">
          {CAREERS.positions.map((p, i) => (
            <li key={p}>
              <a href={storeUrl(CAREERS.applyUrl)} target="_blank" rel="noopener noreferrer" data-cursor="Apliko">
                <span>{String(i + 1).padStart(2, "0")}</span><strong>{p}</strong><em>Komoran · Sllatinë</em><IArrowUp />
              </a>
            </li>
          ))}
        </ul>
        <p className="cr__contact" data-reveal="fade">Pyetje? Shkruani në <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> ose telefononi në <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.</p>
      </section>
    </Page>
  );
}
