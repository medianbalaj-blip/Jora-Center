import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "../lib/motion";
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
    const ctx = gsap.context(() => { off = wireFx(ref.current!); }, ref);
    // Tells the page transition that the new route has mounted and can be revealed.
    window.dispatchEvent(new Event(PAGE_READY));
    return () => { off(); ctx.revert(); };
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
        {lead && <div className="ph__lead" data-reveal="fade" data-delay="0.3">{lead}</div>}
      </div>
      {aside && <div className="ph__aside" data-reveal="fade" data-delay="0.4">{aside}</div>}
    </header>
  );
}
