import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, whenUncovered } from "../lib/motion";
import { wireFx } from "../lib/pageFx";

export const PAGE_READY = "jora:page";

/** Sets the title and wires declarative scroll motion for everything inside. */
export function Page({ title, description, children, deps = [], className = "" }: { title: string; description?: string; children: ReactNode; deps?: unknown[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    document.title = title;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    let off = () => {};
    const ctx = gsap.context(() => {}, ref);
    // Entrance reveals wait for the curtain / intro to start lifting, so they play in view.
    const cancel = whenUncovered(() => ctx.add(() => { if (ref.current) off = wireFx(ref.current); }));
    // Tells the page transition that the new route has mounted and can be revealed.
    window.dispatchEvent(new Event(PAGE_READY));
    return () => { cancel(); off(); ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return <div ref={ref} className={`page ${className}`}>{children}</div>;
}

export function PageHead({ kicker, title, lead, aside, big = false }: { kicker?: string; title: string; lead?: ReactNode; aside?: ReactNode; big?: boolean }) {
  return (
    <header className={`ph wrap ${big ? "ph--big" : ""}`}>
      <div>
        {kicker && <p className="kicker" data-reveal="fade">{kicker}</p>}
        <h1 className="ph__t" data-reveal="chars">{title}</h1>
        <i className="ph__rule" data-reveal="rule" data-delay="0.35" aria-hidden />
        {lead && <div className="ph__lead" data-reveal="fade" data-delay="0.3">{lead}</div>}
      </div>
      {aside && <div className="ph__aside" data-reveal="fade" data-delay="0.4">{aside}</div>}
    </header>
  );
}
