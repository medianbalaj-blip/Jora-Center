import { useEffect, useRef } from "react";
import { gsap, prefersReduced } from "../lib/motion";

/** Price whose digits roll into place like a departure board when it scrolls in. */
export function Price({ value, className = "" }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [int, dec] = value.toFixed(2).split(".");
  const chars = `${Number(int).toLocaleString("de-DE")},${dec}`.split("");
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    const cols = el.querySelectorAll<HTMLElement>(".roll__col");
    // y: 0 — GSAP reads the inline translateY(%) as pixels; zero it so only yPercent moves the column.
    const tw = gsap.fromTo(cols, { y: 0, yPercent: (i) => -90 - (i % 3) * 3 }, {
      y: 0, yPercent: (_i, t: HTMLElement) => -Number(t.dataset.d) * 10, duration: 1.6, stagger: 0.07, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [value]);
  return (
    <span ref={ref} className={`roll ${className}`} aria-label={`${value.toFixed(2).replace(".", ",")} €`}>
      {chars.map((c, i) =>
        /\d/.test(c) ? (
          <span className="roll__win" key={i} aria-hidden>
            <span className="roll__col" data-d={c} style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
              {"0123456789".split("").map((d) => <span key={d}>{d}</span>)}
            </span>
          </span>
        ) : <span key={i} aria-hidden className="roll__sep">{c}</span>
      )}
      <span aria-hidden className="roll__cur">€</span>
    </span>
  );
}
