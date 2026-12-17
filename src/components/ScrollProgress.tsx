import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../lib/motion";

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const set = gsap.quickSetter(bar.current, "scaleX");
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => set(s.progress) });
    return () => st.kill();
  }, []);
  return <div className="sprog" aria-hidden><div ref={bar} /></div>;
}
