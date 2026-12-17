import { Link } from "react-router-dom";
import { useCatalog, categoryUrl } from "../lib/catalog";
import { gsap, useGsap } from "../lib/motion";
import { IArrow } from "../components/Icons";

/** Six "aisles" of the store, pinned and scrolled sideways on desktop; swipeable on phones. */
export function Aisles() {
  const { categories, byId, ready } = useCatalog();
  const ref = useGsap<HTMLElement>(({ scope, reduced }) => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const track = scope.querySelector<HTMLElement>(".ai__track")!;
      const dist = () => track.scrollWidth - innerWidth;
      const h = gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: scope, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.utils.toArray<HTMLElement>(".ai__panel").forEach((panel) => {
        const st = { containerAnimation: h, trigger: panel, start: "left right", end: "right left", scrub: true };
        gsap.fromTo(panel.querySelectorAll(".ai__cut"), { xPercent: (i) => 60 + i * 50, rotate: (i) => (i % 2 ? 14 : -10) }, { xPercent: (i) => -50 - i * 40, rotate: (i) => (i % 2 ? -8 : 12), ease: "none", scrollTrigger: st });
        gsap.fromTo(panel.querySelector(".ai__num"), { xPercent: 30 }, { xPercent: -30, ease: "none", scrollTrigger: st });
        gsap.from(panel.querySelectorAll(".ai__name .ch"), { yPercent: 120, rotate: 8, stagger: 0.03, duration: 1, ease: "expo.out", scrollTrigger: { containerAnimation: h, trigger: panel, start: "left 70%", toggleActions: "play none none reverse" } });
      });
      gsap.to(".ai__progress i", { scaleX: 1, ease: "none", scrollTrigger: { trigger: scope, start: "top top", end: () => `+=${dist()}`, scrub: true } });
    });
    mm.add("(max-width: 899px)", () => {
      gsap.utils.toArray<HTMLElement>(".ai__panel").forEach((panel) => {
        gsap.from(panel.querySelectorAll(".ai__cut"), { y: 80, opacity: 0, rotate: 10, stagger: 0.1, duration: 1.2, scrollTrigger: { trigger: panel, start: "top 85%", once: true } });
      });
    });
    return () => mm.revert();
  }, [ready]);

  return (
    <section className="ai" ref={ref} aria-labelledby="ai-h">
      <div className="ai__head wrap">
        <p className="kicker">Repartet</p>
        <h2 id="ai-h" className="h-sec" data-reveal="lines">Zgjidhni repartin.</h2>
        <p className="ai__lead" data-reveal="fade">Çdo kategori ka produktet e saj me çmimin dhe sasinë që kemi sot në stok.</p>
      </div>
      <div className="ai__track">
        {categories.map((c, i) => {
          const cuts = c.showcase.map((id) => byId.get(id)).filter(Boolean);
          return (
            <Link to={categoryUrl(c.slug)} className={`ai__panel ai__panel--${i % 3}`} key={c.slug} data-cursor="Hap">
              <span className="ai__num" aria-hidden>{c.aisle}</span>
              <div className="ai__cuts" aria-hidden>
                {cuts.map((p, k) => p && <img key={p.id} className={`ai__cut ai__cut--${k}`} src={p.cut ?? p.images[0]} alt="" loading="lazy" />)}
              </div>
              <div className="ai__info">
                <small>Reparti {c.aisle}</small>
                <h3 className="ai__name" aria-label={c.name}>{c.name.split(" ").map((w, j) => <span className="w" key={j} aria-hidden>{w.split("").map((ch, k) => <span className="ch" key={k}>{ch}</span>)}</span>)}</h3>
                <p>{c.tag}</p>
                <span className="ai__go"><b>{c.count} produkte</b><span className="ai__arrow"><IArrow /></span></span>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="ai__progress wrap" aria-hidden><i /></div>
    </section>
  );
}
