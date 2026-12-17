import { Link } from "react-router-dom";
import { Page } from "../components/Page";
import { IArrow } from "../components/Icons";

export default function NotFound() {
  return (
    <Page title="Faqja nuk u gjet | Jora Center" className="nf">
      <div className="wrap nf__in">
        <span className="nf__num" aria-hidden data-reveal="chars">404</span>
        <h1 data-reveal="lines">Kjo faqe nuk ekziston më</h1>
        <p data-reveal="fade">Faqja që po kërkoni mund të jetë zhvendosur ose nuk ekziston më. Provoni të kërkoni produktin ose kthehuni në faqen kryesore.</p>
        <div className="nf__btns" data-reveal="fade"><Link to="/" className="btn btn--red magnetic">Kthehu në kryefaqe <IArrow /></Link><Link to="/produktet" className="btn btn--line">Të gjitha produktet</Link></div>
      </div>
    </Page>
  );
}
