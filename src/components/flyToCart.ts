import { gsap, prefersReduced } from "../lib/motion";

/** Clones the product image and throws it in an arc into the bag icon. */
export function flyToCart(from: Element | null, src: string) {
  const target = document.querySelector("[data-cart-target]");
  if (!from || !target || prefersReduced()) return;
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
  const img = document.createElement("img");
  img.src = src; img.className = "fly"; img.alt = "";
  const size = Math.min(a.width, a.height, 220);
  Object.assign(img.style, { width: `${size}px`, height: `${size}px`, left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px` });
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap.timeline({ onComplete: () => img.remove() })
    .to(img, { x: dx, duration: 0.95, ease: "power1.inOut" }, 0)
    .to(img, { y: dy - 120, duration: 0.42, ease: "power2.out" }, 0)
    .to(img, { y: dy, duration: 0.53, ease: "power2.in" }, 0.42)
    .to(img, { scale: 0.12, rotate: 200, duration: 0.95, ease: "power2.in" }, 0)
    .to(img, { opacity: 0, duration: 0.15 }, 0.85);
}
