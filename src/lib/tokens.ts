/**
 * Motion tokens: the one place that defines how things move.
 * The same values exist as CSS custom properties in styles.css (:root --ease-*, --dur-*),
 * so CSS transitions and GSAP tweens share one rhythm.
 *
 *  ease.out     arrivals: things entering, settling, revealing
 *  ease.inOut   travels: curtains, panels, things moving from A to B
 *  ease.in      exits: things leaving the screen
 *  ease.soft    small UI responses: hovers, nudges
 *  ease.spring  playful pops: badges, hearts, counters
 *  ease.elastic release after a press or drag
 */
export const EASE = {
  out: "expo.out",
  inOut: "expo.inOut",
  in: "expo.in",
  soft: "power3.out",
  spring: "back.out(1.7)",
  elastic: "elastic.out(1, 0.42)",
} as const;

/** Durations in seconds: xs = feedback, sm = UI, md = reveal, lg = scene, xl = cinematic. */
export const DUR = { xs: 0.22, sm: 0.45, md: 0.8, lg: 1.2, xl: 1.8 } as const;

/** Stagger steps in seconds: chars, items, blocks. */
export const STAGGER = { chars: 0.025, items: 0.07, blocks: 0.14 } as const;
