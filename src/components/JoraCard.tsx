import { useEffect, useRef } from "react";
import { gsap, isTouch, prefersReduced } from "../lib/motion";
import { Logo } from "./Logo";

/** The digital Jora Center Card as a tilting, holographic 3D object. */
export function JoraCard({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    const host = el.parentElement!;
    const rx = gsap.quickTo(el, "rotateX", { duration: 0.8, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotateY", { duration: 0.8, ease: "power3.out" });
    const idle = gsap.to(el, { rotateY: 14, rotateX: -6, y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    if (isTouch()) return () => idle.kill();
    const move = (e: PointerEvent) => {
      idle.pause();
      const r = host.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      rx(-y * 26); ry(x * 32);
      el.style.setProperty("--gx", `${(x + 0.5) * 100}%`); el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
    };
    const leave = () => { rx(0); ry(0); idle.resume(); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => { idle.kill(); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div className={`jc ${className}`} ref={ref} role="img" aria-label="Jora Center Card, kartela digjitale">
      <div className="jc__face">
        <div className="jc__top"><Logo tagline={false} className="logo--white" /><span className="jc__chip" /></div>
        <div className="jc__mid">Jora Center Card</div>
        <div className="jc__bot"><span>Kartelë digjitale</span><span>Pikë në çdo blerje</span></div>
        <span className="jc__holo" aria-hidden />
        <span className="jc__shine" aria-hidden />
      </div>
    </div>
  );
}
