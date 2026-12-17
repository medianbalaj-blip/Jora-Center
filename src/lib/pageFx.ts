import { gsap, ScrollTrigger, SplitText, prefersReduced, isTouch, entranceLead } from "./motion";

/**
 * Declarative scroll motion. Mark elements in JSX and this wires them up:
 *  data-reveal="lines" | "words" | "chars" | "fade" | "up" | "img" | "scale" | "stagger"
 *               | "left" | "right" (slide in from that side) | "rule" (line draws across)
 *               | "tilt" (children flip up in 3D, one after another)
 *  data-count="302"         counts up when it enters
 *  data-speed="0.2"         parallax (positive = slower than scroll)
 *  class "magnetic"         follows the pointer a little
 * Returns a cleanup function. Call it inside gsap.context so everything reverts.
 */
export function wireFx(root: HTMLElement) {
  const reduced = prefersReduced();
  const q = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T & HTMLElement>(s));
  const cleanups: (() => void)[] = [];

  if (reduced) {
    q("[data-count]").forEach((el) => { el.textContent = fmt(Number(el.dataset.count), el.dataset.suffix); });
    return () => {};
  }

  // things already on screen wait until the curtain has cleared them
  const lead = entranceLead();
  const vh = window.innerHeight;
  q("[data-reveal]").forEach((el) => {
    const kind = el.dataset.reveal;
    const delay = Number(el.dataset.delay || 0) + (lead && el.getBoundingClientRect().top < vh * 0.9 ? lead : 0);
    const st = { trigger: el, start: el.dataset.start || "top 88%", once: true };
    if (kind === "lines" || kind === "words" || kind === "chars") {
      const split = SplitText.create(el, {
        type: kind === "chars" ? "words,chars" : kind === "words" ? "words" : "lines",
        mask: kind === "chars" ? "words" : kind,
        linesClass: "sl", wordsClass: "sw", charsClass: "sc",
        autoSplit: kind === "lines",
        onSplit(self) {
          const targets = kind === "chars" ? self.chars : kind === "words" ? self.words : self.lines;
          return gsap.from(targets, {
            yPercent: 115, rotate: kind === "lines" ? 0 : 6, duration: kind === "chars" ? 1.15 : 1.25,
            stagger: kind === "chars" ? 0.022 : kind === "words" ? 0.045 : 0.09, delay, scrollTrigger: st,
          });
        },
      });
      cleanups.push(() => split.revert());
    } else if (kind === "img") {
      const inner = el.querySelector("img, video, .img-inner");
      const tl = gsap.timeline({ scrollTrigger: st, delay });
      tl.fromTo(el, { clipPath: "inset(18% 12% 18% 12% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.6, ease: "expo.inOut" });
      if (inner) tl.fromTo(inner, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0);
    } else if (kind === "scale") {
      gsap.from(el, { scale: 0.86, opacity: 0, duration: 1.4, delay, scrollTrigger: st });
    } else if (kind === "stagger") {
      // transformPerspective gives the tilt real depth (without it rotateX just squashes)
      gsap.from(el.children, { y: 70, opacity: 0, rotateX: -18, transformPerspective: 900, transformOrigin: "50% 0%", stagger: 0.07, duration: 1.2, delay, scrollTrigger: st });
    } else if (kind === "tilt") {
      gsap.from(el.children, { yPercent: 30, opacity: 0, rotateX: -70, transformPerspective: 1100, transformOrigin: "50% 100%", stagger: 0.09, duration: 1.3, delay, scrollTrigger: st });
    } else if (kind === "left" || kind === "right") {
      gsap.from(el, { xPercent: kind === "left" ? -14 : 14, opacity: 0, duration: 1.3, delay, scrollTrigger: st });
    } else if (kind === "rule") {
      gsap.from(el, { scaleX: 0, transformOrigin: "0% 50%", duration: 1.4, ease: "expo.inOut", delay, scrollTrigger: st });
    } else if (kind === "up") {
      gsap.from(el, { y: 90, opacity: 0, duration: 1.3, delay, scrollTrigger: st });
    } else {
      // no blur filter: animating filter repaints every frame and stutters on phones
      gsap.from(el, { y: 36, opacity: 0, duration: 1.2, delay, scrollTrigger: st });
    }
  });

  q("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count);
    const o = { v: 0 };
    el.textContent = fmt(0, el.dataset.suffix);
    gsap.to(o, {
      v: to, duration: Number(el.dataset.duration || 2.2), ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => { el.textContent = fmt(Math.round(o.v), el.dataset.suffix); },
    });
  });

  q("[data-speed]").forEach((el) => {
    const s = Number(el.dataset.speed);
    gsap.fromTo(el, { yPercent: -s * 50 }, { yPercent: s * 50, ease: "none", scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true } });
  });

  if (!isTouch()) q(".magnetic").forEach((el) => cleanups.push(magnetic(el)));

  ScrollTrigger.refresh();
  return () => cleanups.forEach((c) => c());
}

const fmt = (n: number, suffix = "") => `${n.toLocaleString("de-DE")}${suffix}`;

export function magnetic(el: HTMLElement, strength = 0.35) {
  const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
  const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    xTo((e.clientX - r.left - r.width / 2) * strength);
    yTo((e.clientY - r.top - r.height / 2) * strength);
  };
  const leave = () => { xTo(0); yTo(0); };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); gsap.set(el, { x: 0, y: 0 }); };
}
