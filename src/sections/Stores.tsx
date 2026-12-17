import { STORES, CONTACT } from "../lib/site";
import { gsap, useGsap } from "../lib/motion";
import { IPin, IArrowUp, IPhone, IMail } from "../components/Icons";

export function Stores({ heading = true }: { heading?: boolean }) {
  const ref = useGsap<HTMLElement>(({ reduced }) => {
    if (reduced) return;
    gsap.utils.toArray<HTMLElement>(".sx__card").forEach((c, i) => {
      gsap.fromTo(c, { clipPath: "inset(30% 20% 30% 20% round 40px)", y: 100 }, { clipPath: "inset(0% 0% 0% 0% round 28px)", y: 0, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 30%", scrub: 0.8 } });
      gsap.fromTo(c.querySelector("img"), { scale: 1.45, yPercent: -8 }, { scale: 1.05, yPercent: 8, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(c.querySelectorAll(".sx__body > *"), { y: 40, opacity: 0, stagger: 0.07, duration: 1, delay: i * 0.1, scrollTrigger: { trigger: c, start: "top 60%", once: true } });
    });
  });
  return (
    <section className="sx wrap" ref={ref} aria-labelledby="sx-h">
      {heading && (
        <header className="sx__head">
          <h2 id="sx-h" className="h-sec" data-reveal="lines">Na gjeni në Komoran dhe Sllatinë.</h2>
          <div className="sx__contact" data-reveal="fade">
            <a href={CONTACT.phoneHref}><IPhone /> {CONTACT.phone}</a>
            <a href={`mailto:${CONTACT.email}`}><IMail /> {CONTACT.email}</a>
            <span>Mbështetja: {CONTACT.supportHours}</span>
          </div>
        </header>
      )}
      <div className="sx__grid">
        {STORES.map((s) => (
          <a key={s.name} href={s.map} target="_blank" rel="noopener noreferrer" className="sx__card" data-cursor="Harta">
            <img src={s.photo} alt={s.photoAlt} loading="lazy" />
            <div className="sx__body">
              <span className="sx__tag">{s.tag}</span>
              <strong className="sx__name">{s.name}</strong>
              <p>{s.note}</p>
              <span className="sx__pin"><IPin /> {s.where}</span>
              <span className="sx__go">Hap në hartë <IArrowUp /></span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
