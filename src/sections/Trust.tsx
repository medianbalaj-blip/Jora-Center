import { TRUST } from "../lib/site";
import { gsap, useGsap } from "../lib/motion";
import { ITruck, ICash, IReturn, IChat } from "../components/Icons";

const ICONS = [ITruck, ICash, IReturn, IChat];

/** Sticky cards that stack; each one recedes as the next slides over it. */
export function Trust() {
  const ref = useGsap<HTMLElement>(({ reduced }) => {
    if (reduced) return;
    const cards = gsap.utils.toArray<HTMLElement>(".tc__card");
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      gsap.to(c, { scale: 0.9 - (cards.length - i) * 0.015, rotateX: 8, filter: "brightness(0.72)", ease: "none",
        scrollTrigger: { trigger: cards[i + 1], start: "top 80%", end: "top 15%", scrub: true } });
    });
  });
  return (
    <section className="tc wrap" ref={ref} aria-labelledby="tc-h">
      <div className="tc__head">
        <p className="kicker">Dërgesa dhe siguria</p>
        <h2 id="tc-h" className="h-sec" data-reveal="lines">Porositni online, paguani në derë.</h2>
      </div>
      <ul className="tc__list">
        {TRUST.map((t, i) => {
          const I = ICONS[i];
          return (
            <li key={t.k} className={`tc__card tc__card--${i}`} style={{ top: `calc(110px + ${i * 26}px)` }}>
              <span className="tc__k">{t.k}</span>
              <span className="tc__icon"><I size={40} /></span>
              <h3>{t.t}</h3>
              <p>{t.d}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
