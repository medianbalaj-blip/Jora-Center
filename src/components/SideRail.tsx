import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGsap, getLenis, EASE, DUR, STAGGER } from "../lib/motion";
import { INTRO_DONE, introPlayed } from "./Preloader";
import { useCatalog } from "../lib/catalog";

/** Home sections in page order; `dark` flips the rail to white text over dark/red sections. */
const ITEMS: { sel: string; label: string; dark?: boolean }[] = [
  { sel: ".hero", label: "Hyrja", dark: true },
  { sel: ".ai", label: "Repartet" },
  { sel: ".sp", label: "Në fokus", dark: true },
  { sel: ".home > .rail", label: "Të rejat" },
  { sel: ".st", label: "Për çdo ditë" },
  { sel: ".r3", label: "360°", dark: true },
  { sel: ".of", label: "Ofertat" },
  { sel: ".tc", label: "Dërgesa" },
  { sel: ".ct", label: "Jora Card", dark: true },
  { sel: ".sx", label: "Dyqanet" },
];

/**
 * Edge index of the home page (wide screens): numbered sections slide in from the left
 * after the intro, the active one grows, a fill line tracks progress, clicks glide there.
 */
export function SideRail() {
  const { ready } = useCatalog(); // Spotlight and 360° render only once the catalogue is in
  const [active, setActive] = useState(0);
  const [found, setFound] = useState<boolean[]>(() => ITEMS.map(() => true));
  const nav = useRef<HTMLElement>(null);
  const ref = useGsap<HTMLDivElement>(({ reduced }) => {
    const root = nav.current?.closest(".page");
    if (!root || !nav.current) return;
    const els = ITEMS.map((it) => root.querySelector<HTMLElement>(it.sel));
    setFound(els.map(Boolean));
    els.forEach((el, i) => {
      if (!el) return;
      ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", onToggle: (s) => { if (s.isActive) setActive(i); } });
    });
    const fill = nav.current.querySelector<HTMLElement>(".srail__fill");
    if (fill) gsap.set(fill, { scaleY: 0 });
    ScrollTrigger.create({ trigger: root, start: "top top", end: "bottom bottom", onUpdate: (s) => { if (fill) gsap.set(fill, { scaleY: s.progress }); } });
    // tuck away over the footer
    const ft = document.querySelector<HTMLElement>(".ft");
    if (ft) ScrollTrigger.create({ trigger: ft, start: "top 70%", onToggle: (s) => nav.current?.classList.toggle("is-away", s.isActive) });
    if (reduced) return;
    const enter = () => gsap.fromTo(nav.current!.querySelectorAll(".srail__track, .srail li"),
      { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: DUR.lg, ease: EASE.out, stagger: STAGGER.items, delay: 0.4 });
    if (introPlayed.value) enter();
    else window.addEventListener(INTRO_DONE, enter, { once: true });
    return () => window.removeEventListener(INTRO_DONE, enter);
  }, [ready]);

  const go = (i: number) => {
    const el = nav.current?.closest(".page")?.querySelector<HTMLElement>(ITEMS[i].sel);
    if (!el) return;
    const l = getLenis();
    if (l) l.scrollTo(el, { duration: 1.6 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={ref} className="srail-host">
      <nav ref={nav} className={`srail ${ITEMS[active]?.dark ? "is-dark" : ""}`} aria-label="Seksionet e faqes">
        <div className="srail__track" aria-hidden><i className="srail__fill" /></div>
        <ol>
          {ITEMS.map((it, i) => found[i] && (
            <li key={it.sel} className={i === active ? "is-on" : ""}>
              <button type="button" onClick={() => go(i)} aria-current={i === active ? "true" : undefined}>
                <b>{String(i + 1).padStart(2, "0")}</b><span>{it.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
