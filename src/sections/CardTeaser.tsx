import { Link } from "react-router-dom";
import { CARD, CONTACT } from "../lib/site";
import { gsap, useGsap } from "../lib/motion";
import { JoraCard } from "../components/JoraCard";
import { IArrow } from "../components/Icons";

export function CardTeaser() {
  const ref = useGsap<HTMLElement>(({ reduced }) => {
    if (reduced) return;
    gsap.fromTo(".ct__stage", { rotateZ: -18, yPercent: 30, scale: 0.7 }, { rotateZ: 0, yPercent: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".ct", start: "top bottom", end: "center center", scrub: 1 } });
    gsap.from(".ct__perk", { x: 80, opacity: 0, stagger: 0.08, duration: 1.1, scrollTrigger: { trigger: ".ct__perks", start: "top 85%", once: true } });
  });
  return (
    <section className="ct" ref={ref} aria-labelledby="ct-h" data-cursor-dark>
      <div className="wrap ct__grid">
        <div className="ct__stage"><JoraCard /></div>
        <div className="ct__copy">
          <p className="kicker kicker--w">Jora Center Card</p>
          <h2 id="ct-h" className="h-sec" data-reveal="lines">Jora Center ju shpërblen.</h2>
          <p className="ct__lead" data-reveal="fade">{CARD.lead}</p>
          <ul className="ct__perks">
            {CARD.perks.slice(0, 4).map((p) => <li className="ct__perk" key={p.t}><strong>{p.t}</strong><span>{p.d}</span></li>)}
          </ul>
          <div className="ct__btns">
            <Link to="/jora-center-card" className="btn btn--white magnetic">Mëso më shumë <IArrow /></Link>
            <a href={CONTACT.apps.ios} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-w">App Store</a>
            <a href={CONTACT.apps.android} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-w">Google Play</a>
          </div>
        </div>
      </div>
    </section>
  );
}
