import type { PolicyDoc } from "../lib/site";
import { CONTACT } from "../lib/site";
import { Page, PageHead } from "../components/Page";

export default function Policy({ doc }: { doc: PolicyDoc }) {
  const id = (h: string) => h.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");
  return (
    <Page title={`${doc.title} | Jora Center`} description={doc.intro} deps={[doc.title]} className="policy">
      <PageHead kicker="Politikat" title={doc.title} lead={doc.intro} />
      <div className="wrap po">
        <nav className="po__toc" aria-label="Në këtë faqe">
          <p>Në këtë faqe</p>
          {doc.sections.map((s) => <a key={s.h} href={`#${id(s.h)}`}>{s.h}</a>)}
        </nav>
        <div className="po__body">
          {doc.sections.map((s, i) => (
            <section key={s.h} id={id(s.h)} data-reveal="fade">
              <h2><span>{String(i + 1).padStart(2, "0")}</span>{s.h}</h2>
              {s.p.map((p) => <p key={p}>{p}</p>)}
            </section>
          ))}
          <section data-reveal="fade" className="po__contact">
            <h2>Kontakti</h2>
            <p>Për çdo pyetje mbi dërgesën, kthimin, anulimin ose rimbursimin, na kontaktoni: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> ose telefononi në <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>. {CONTACT.supportHours}.</p>
          </section>
        </div>
      </div>
    </Page>
  );
}
