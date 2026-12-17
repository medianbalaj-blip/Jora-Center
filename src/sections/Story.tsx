import { useState } from "react";
import { Link } from "react-router-dom";
import { STORY } from "../lib/site";
import { gsap, useGsap } from "../lib/motion";
import { IArrow } from "../components/Icons";

/** "Jora Center është për…" — the word swaps while each picture wipes open in a circle. */
export function Story() {
  const [on, setOn] = useState(0);
  const ref = useGsap<HTMLElement>(({ scope, reduced }) => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        // On the timeline (not the trigger) so it follows the smoothed scrub: the word switches
        // exactly when the next circle wipe is half open.
        onUpdate: () => setOn(Math.max(0, Math.min(STORY.length - 1, Math.floor(tl.time() + 0.1)))),
        scrollTrigger: { trigger: scope, start: "top top", end: `+=${STORY.length * 85}%`, pin: ".st__pin", scrub: 0.7 },
      });
      STORY.forEach((_, i) => {
        if (i === 0) return;
        tl.fromTo(`.st__img--${i}`, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.8, ease: "power2.inOut" }, i - 0.5)
          .fromTo(`.st__img--${i} img`, { scale: 1.5 }, { scale: 1, duration: 1 }, i - 0.5)
          .to(`.st__img--${i - 1} img`, { scale: 0.9, duration: 0.8, ease: "power2.inOut" }, i - 0.5);
      });
      tl.to(".st__frame", { rotate: 0, duration: STORY.length - 0.5 }, 0)
        .to({}, { duration: 0.4 }); // hold on the last picture before the pin releases
    });
    mm.add("(max-width: 899px)", () => {
      gsap.utils.toArray<HTMLElement>(".st__m").forEach((m) => gsap.from(m, { y: 60, opacity: 0, duration: 1.1, scrollTrigger: { trigger: m, start: "top 88%", once: true } }));
    });
    return () => mm.revert();
  });
  return (
    <section className="st" ref={ref} aria-labelledby="st-h">
      <div className="st__pin">
        <div className="wrap st__grid">
          <div className="st__copy">
            <p className="kicker">Për çdo ditë</p>
            <h2 id="st-h" className="st__h">
              <span>Jora Center është për</span>
              <span className="st__words" aria-live="polite">
                {STORY.map((s, i) => <span key={s.word} className={`st__word ${i === on ? "is-on" : i < on ? "is-past" : ""}`}>{s.word}.</span>)}
              </span>
            </h2>
            <p className="st__line" key={on}>{STORY[on].line}</p>
            <Link to={STORY[on].to} className="btn btn--red magnetic">Shiko {STORY[on].word.toLowerCase()} <IArrow /></Link>
            <ol className="st__dots" aria-hidden>{STORY.map((s, i) => <li key={s.word} className={i === on ? "is-on" : ""} />)}</ol>
          </div>
          <div className="st__frame">
            {STORY.map((s, i) => <div className={`st__img st__img--${i}`} key={s.word}><img src={s.img} alt="" loading="lazy" /></div>)}
          </div>
        </div>
      </div>
      <div className="wrap st__mobile">
        {STORY.map((s) => (
          <Link to={s.to} className="st__m" key={s.word}>
            <img src={s.img} alt="" loading="lazy" />
            <strong>{s.word}.</strong>
            <p>{s.line}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
