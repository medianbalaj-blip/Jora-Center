import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FLYERS, currentFlyer, flyerCover, flyerEnd, flyerPdf, isRunning } from "../lib/site";
import { useCatalog } from "../lib/catalog";
import { gsap, useGsap, isTouch } from "../lib/motion";
import { IArrow, IArrowUp } from "../components/Icons";
import { Rail } from "./Rail";

function useCountdown(end: Date, active: boolean) {
  const [left, setLeft] = useState(() => end.getTime() - Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setLeft(end.getTime() - Date.now()), 1000);
    return () => clearInterval(t);
  }, [end, active]);
  const s = Math.max(0, Math.floor(left / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export function Offers() {
  const { collection, ready } = useCatalog();
  const f = currentFlyer();
  const live = isRunning(f);
  const cd = useCountdown(flyerEnd(f), live);
  const card = useRef<HTMLAnchorElement>(null);
  const past = FLYERS.filter((x) => x.id !== f.id).slice(0, 4);

  const ref = useGsap<HTMLElement>(({ reduced }) => {
    if (reduced) return;
    gsap.fromTo(".of__fan img", { rotate: 0, x: 0, y: 0 }, {
      rotate: (i) => -16 + i * 9, x: (i) => -150 + i * 85, y: (i) => Math.abs(i - 1.5) * 26, ease: "none",
      scrollTrigger: { trigger: ".of__fan", start: "top 90%", end: "center 45%", scrub: 0.8 },
    });
    gsap.fromTo(".of__card", { rotateY: -35, rotateX: 12, scale: 0.85 }, { rotateY: 0, rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".of__card", start: "top bottom", end: "center center", scrub: 0.8 } });
  }, [ready]);

  const tilt = (e: React.PointerEvent) => {
    if (isTouch() || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card.current, { rotateY: x * 18, rotateX: -y * 14, duration: 0.7, ease: "power3.out", overwrite: "auto" });
    card.current.style.setProperty("--gx", `${(x + 0.5) * 100}%`); card.current.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };

  return (
    <section className="of" ref={ref} aria-labelledby="of-h">
      <div className="wrap of__grid">
        <div className="of__copy">
          <p className="kicker">Ofertat e javës</p>
          <h2 id="of-h" className="h-sec" data-reveal="lines">Fletushka e re çdo javë.</h2>
          <p className="of__lead" data-reveal="fade">Fletushkat e reja publikohen çdo javë. Shihni të gjitha ofertat dhe arkivin e fletushkave.</p>
          <div className="of__now" data-reveal="fade">
            <span className={`of__pill ${live ? "is-live" : ""}`}>{live ? "Aktive tani" : "Fletushka e fundit"}</span>
            <strong>{f.title}</strong>
            <span>{f.label} · {f.note}</span>
          </div>
          {live && (
            <div className="of__cd" aria-label="Përfundon pas">
              {[["d", "ditë"], ["h", "orë"], ["m", "min"], ["s", "sek"]].map(([k, l]) => (
                <span key={k}><b>{String(cd[k as keyof typeof cd]).padStart(2, "0")}</b><small>{l}</small></span>
              ))}
            </div>
          )}
          <div className="of__btns">
            <a href={flyerPdf(f)} target="_blank" rel="noopener noreferrer" className="btn btn--red magnetic">Hap fletushkën <IArrowUp /></a>
            <Link to="/oferta" className="btn btn--line magnetic">Të gjitha ofertat <IArrow /></Link>
          </div>
        </div>
        <div className="of__visual">
          <div className="of__fan" aria-hidden>{past.map((x) => <img key={x.id} src={flyerCover(x)} alt="" loading="lazy" />)}</div>
          <a ref={card} href={flyerPdf(f)} target="_blank" rel="noopener noreferrer" className="of__card" onPointerMove={tilt} onPointerLeave={() => card.current && gsap.to(card.current, { rotateY: 0, rotateX: 0, duration: 1.2, ease: "elastic.out(1,0.5)" })} data-cursor="Hap">
            <img src={flyerCover(f)} alt={`Fletushka: ${f.title}, ${f.label}`} />
            <span className="of__sheen" aria-hidden />
          </a>
        </div>
      </div>
      <Rail title="Nga ofertat e javës" lead="Produkte të përzgjedhura nga dyqani, me çmime që ndryshojnë çdo javë. Sasitë janë të kufizuara." products={collection("weeklyOffers")} cta={{ to: "/oferta", label: "Të gjitha ofertat" }} />
    </section>
  );
}
