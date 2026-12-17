import type { Variants } from "framer-motion";

/*
 * Shared motion language (CLAUDE.md "Motion"). Slow and calm: ease-out curves,
 * 400 to 800ms, small distances. Nothing bouncy. Every animated component
 * reads its timing from here so the site moves as one system.
 * Reduced motion is handled in globals.css: [data-reveal] and [data-draw]
 * are forced to their final state, so content just appears.
 */

/** Soft ease-out: quick to start, long gentle settle. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  fast: 0.4,
  base: 0.6,
  slow: 0.8,
} as const;

/** Vertical travel for fade-ups, in px. */
export const DISTANCE = 16;

/** Delay between siblings: header parts, list items. */
export const STAGGER = 0.08;

/** Cards and timeline entries ease in one after another, a touch slower. */
export const CARD_STAGGER = 0.12;

/** Reveal once, a little after the element's top enters the viewport. */
export const VIEWPORT = { once: true, margin: "0px 0px -10% 0px" } as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: DISTANCE },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
};

export const staggerChildren = (stagger: number = STAGGER): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger } },
});

/** The resolution line rule draws itself left to right (stroke-dashoffset via pathLength). */
export const drawLine: Variants = {
  hidden: { pathLength: 0 },
  visible: { pathLength: 1, transition: { duration: DURATION.slow, ease: EASE_OUT } },
};

/**
 * Home hero logo: the right-hand lines converge over ~2.8s (each line easing
 * in-out, outer lines lagging so they arrive last) and merge into the single
 * straight line as they land, then the text fades in. Same timing as the
 * original line hero.
 */
export const HERO = {
  delay: 0.225,
  duration: 2.55,
  /** Share of the clock the outermost lines wait before starting. */
  lineLag: 0.22,
  textDelay: 2.025,
} as const;

/** Route changes: a quick, soft fade. */
export const pageFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: DURATION.fast, ease: EASE_OUT },
} as const;

/** Ambient motion: slow, continuous, and only while on screen (see src/lib/ambient.ts). */
export const AMBIENT = {
  /** Ripple travel along the logo lines, in logo units per second. */
  ripple: 26,
  /** Seconds for the ripple to reach full speed, so it never starts with a jerk. */
  rampUp: 2.5,
  /** Seconds for the purple background to breathe in and out once. */
  breath: 16,
  /** Speed of the lines flowing into the closing button. */
  reach: 0.7,
} as const;

/** "What we hear": the line drawing changing shape, and how long each challenge holds before the next. */
export const MORPH = { duration: 1.1, lag: 0.018, hold: 5.5 } as const;

/** Lens map camera, in seconds. `rise`: how far back it pulls between stops, as a share of the overview. `card`: when the lens card opens, as a share of the flight. */
export const MAP = { zoom: 1.5, travel: 2.2, rise: 0.8, card: 0.7 } as const;

/**
 * Kate's two moments (Superpower, WhyHd), in seconds. `hold`: the first state
 * shows before anything moves; `read`: extra time to read her name; `resolve`:
 * the lines coming together.
 */
export const MOMENT = { hold: 0.5, read: 0.7, resolve: 1.9 } as const;

/** The four lenses: seconds for one to come forward and into focus. */
export const LENS = { focus: 1.3 } as const;

/** Offering drawings: seconds for one to act itself out. */
export const SCENE = { duration: 3.6 } as const;
