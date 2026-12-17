import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCatalog, productUrl, money, displayName, type Product } from "../lib/catalog";
import { gsap, ScrollTrigger, sceneTier, useGsap, isDesktop } from "../lib/motion";
import { INTRO_DONE, introPlayed } from "../components/Preloader";
import { IArrow } from "../components/Icons";
import type { SceneApi } from "./heroScene";

const LINES = [["Gjithçka", "që"], ["e", "bën", "jetën"], ["më", "të", "mirë."]];

export function Hero() {
  const { collection, products, categories, ready } = useCatalog();
  const navigate = useNavigate();
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<SceneApi | null>(null);
  const tag = useRef<HTMLDivElement>(null);
  const [tier] = useState(sceneTier);
  const [hover, setHover] = useState<Product | null>(null);
  const heroProducts = collection("hero").filter((p) => p.cut);
  const fallbackCuts = (heroProducts.length ? heroProducts : products.filter((p) => p.cut)).slice(0, 7);

  // 3D scene lifecycle (lazy-loaded so three.js never blocks first paint)
  useEffect(() => {
    if (tier === "none" || !ready || !canvas.current) return;
    let dead = false;
    const list = heroProducts.length >= 8 ? heroProducts : products.filter((p) => p.cut);
    import("./heroScene").then(({ createHeroScene }) => {
      if (dead || !canvas.current) return;
      api.current = createHeroScene({
        canvas: canvas.current, products: list, lite: tier === "lite",
        onPick: (p) => navigate(productUrl(p)),
        onHover: setHover,
      });
      if (introPlayed.value) api.current.intro();
    });
    return () => { dead = true; api.current?.destroy(); api.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier, ready]);

  // follow-the-cursor product tag
  useEffect(() => {
    const el = tag.current;
    if (!el) return;
    const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
    const m = (e: PointerEvent) => { x(e.clientX + 22); y(e.clientY + 22); };
    window.addEventListener("pointermove", m);
    return () => window.removeEventListener("pointermove", m);
  }, []);

  // Entrance: runs once per mount, with explicit end values so a re-run can never freeze it mid-way.
  const introRef = useGsap<HTMLDivElement>(({ scope, reduced }) => {
    const inner = scope.querySelectorAll<HTMLElement>(".hero__t .chi");
    let done = false;
    const enter = () => {
      if (done) return;
      done = true;
      api.current?.intro();
      if (reduced) { gsap.set(inner, { opacity: 1 }); return; }
      gsap.timeline({ delay: 0.1 })
        .fromTo(inner, { yPercent: 120, rotateX: -80, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.4, stagger: 0.028, ease: "expo.out" })
        .fromTo(".hero__sub, .hero__ctas > *", { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 1.1 }, 0.6)
        .fromTo(".hero__badge-c", { scale: 0, rotate: -180 }, { scale: 1, rotate: 0, duration: 1.4, ease: "back.out(1.6)" }, 0.8)
        .fromTo(".hero__badge svg", { opacity: 0 }, { opacity: 1, duration: 1 }, 0.9)
        .fromTo(".hero__meta > *", { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.9 }, 0.9)
        .fromTo(".hero__fb img", { y: 200, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, duration: 1.4 }, 0.2);
    };
    if (introPlayed.value) enter(); else window.addEventListener(INTRO_DONE, enter);
    return () => window.removeEventListener(INTRO_DONE, enter);
  }, []);

  const root = useGsap<HTMLElement>(({ scope, reduced }) => {
    const chars = scope.querySelectorAll<HTMLElement>(".hero__t .ch");
    if (reduced) return;


    const mm = gsap.matchMedia();
    mm.add({ d: "(min-width: 900px)", m: "(max-width: 899px)" }, (c) => {
      const desk = c.conditions!.d;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scope, start: "top top", end: desk ? "+=190%" : "+=120%", pin: ".hero__stage", scrub: 0.9,
          onUpdate: (s) => api.current?.setProgress(s.progress),
        },
      });
      tl.to(chars, {
        x: () => gsap.utils.random(-500, 500), y: () => gsap.utils.random(-400, 200), z: () => gsap.utils.random(-200, 400),
        rotate: () => gsap.utils.random(-90, 90), opacity: 0, filter: "blur(8px)", stagger: { each: 0.01, from: "random" }, duration: 0.5, ease: "power2.in",
      }, 0)
        .to(".hero__lower, .hero__meta, .hero__badge", { y: -80, autoAlpha: 0, duration: 0.25, ease: "power2.in" }, 0)
        .fromTo(".hero__stat .sl", { yPercent: 110 }, { yPercent: 0, stagger: 0.08, duration: 0.3, ease: "expo.out" }, 0.45)
        .fromTo(".hero__statsub", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.2 }, 0.6)
        .to(".hero__stat .sl, .hero__statsub", { yPercent: -110, opacity: 0, stagger: 0.05, duration: 0.25, ease: "power2.in" }, 0.95)
        .to({}, { duration: 0.1 });
      gsap.to(".hero__fb img", { yPercent: (i) => -40 - i * 18, ease: "none", scrollTrigger: { trigger: scope, start: "top top", end: "bottom top", scrub: true } });
    });
    // 2.5D fallback follows the pointer
    let off = () => {};
    if (isDesktop()) {
      const imgs = gsap.utils.toArray<HTMLElement>(".hero__fb img");
      const qs = imgs.map((el) => ({ x: gsap.quickTo(el, "x", { duration: 1, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 1, ease: "power3" }), d: Number(el.dataset.depth) }));
      const mv = (e: PointerEvent) => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; qs.forEach((q) => { q.x(nx * 60 * q.d); q.y(ny * 40 * q.d); }); };
      window.addEventListener("pointermove", mv);
      off = () => window.removeEventListener("pointermove", mv);
    }
    return () => { off(); mm.revert(); ScrollTrigger.refresh(); };
  }, [ready]);

  return (
    <section className={`hero hero--${tier}`} ref={root} aria-label="Mirë se vini në Jora Center">
      <div className="hero__stage" ref={introRef}>
        {tier !== "none" ? <canvas ref={canvas} className="hero__canvas" data-cursor-dark aria-label="Sallë ekspozite 3D me produkte nga Jora Center. Prekni një produkt për ta hapur." /> : (
          <div className="hero__fb" aria-hidden>
            {fallbackCuts.map((p, i) => <img key={p.id} src={p.cut!} alt="" data-depth={1 + (i % 3)} style={{ ["--i" as string]: i }} />)}
          </div>
        )}
        <div className="hero__vignette" aria-hidden />
        <div className="hero__copy wrap">
          <h1 className="hero__t" aria-label="Gjithçka që e bën jetën më të mirë.">
            {LINES.map((line, li) => (
              <span className="hero__line" key={li} aria-hidden>
                {line.map((w, wi) => (
                  <span className="hero__word" key={wi}>{w.split("").map((c, ci) => <span className="ch" key={ci}><span className="chi">{c}</span></span>)}</span>
                ))}
              </span>
            ))}
          </h1>
          <div className="hero__lower">
          <p className="hero__sub">Zbulo një botë produktesh për shtëpinë, familjen dhe përditshmërinë tënde.</p>
          <div className="hero__ctas">
            <Link to="/produktet" className="btn btn--white btn--lg magnetic" data-cursor="Hyr">Zbulo produktet <IArrow /></Link>
            <Link to="/oferta" className="btn btn--ghost-w btn--lg magnetic">Shiko ofertat</Link>
          </div>
          </div>
        </div>
        <div className="hero__meta wrap" aria-hidden>
          <span>{tier === "none" ? "Nga kuzhina te kopshti, gjithçka në një vend." : "Nga kuzhina te kopshti, gjithçka në një vend. Prekni një produkt për ta parë."}</span>
          <span className="hero__scroll"><i />Lëvizni poshtë</span>
        </div>
        <Link to="/oferta" className="hero__badge" aria-label="Ofertat e javës" data-cursor="Ofertat">
          <svg viewBox="0 0 200 200" aria-hidden>
            <defs><path id="hb-c" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
            <text><textPath href="#hb-c" textLength="486" lengthAdjust="spacing">OFERTAT E JAVËS ✦ FLETUSHKA ✦ JORA CENTER ✦</textPath></text>
          </svg>
          <span className="hero__badge-c">%</span>
        </Link>
        <div className="hero__stat wrap" aria-hidden>
          <p className="hero__statline"><span className="slm"><span className="sl">{products.length || 302} produkte.</span></span></p>
          <p className="hero__statline"><span className="slm"><span className="sl">{categories.length || 6} kategori.</span></span></p>
          <p className="hero__statline"><span className="slm"><span className="sl">Dy dyqane.</span></span></p>
          <p className="hero__statsub">Komoran dhe Sllatinë e Madhe, me dërgesë në të gjithë Kosovën.</p>
        </div>
      </div>
      <div ref={tag} className={`hero__tag ${hover ? "is-on" : ""}`} aria-hidden>
        {hover && <><strong>{displayName(hover)}</strong><span>{money(hover.price)}</span></>}
      </div>
    </section>
  );
}
