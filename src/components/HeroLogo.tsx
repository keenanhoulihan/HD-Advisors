"use client";

import { animate, motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useAmbient } from "@/lib/ambient";
import { HERO_LOGO, LINE_STROKE, RIGHT, rightLinePath, ripplePath } from "@/lib/hero-logo";
import { AMBIENT, HERO } from "@/lib/motion";

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Convergence sweeps from the point back toward the D, like the original hero. */
const SWEEP = 0.6;
const MID = (RIGHT.offsets.length - 1) / 2;
/**
 * A tail fades out over its last MERGE units above or below the center line
 * (~1.6px on desktop), so tails never pile up as a thick stroke while they
 * settle. Smaller than the closest line's starting distance (2.7), so at the
 * start all 22 lines are fully drawn and the single line is not there yet.
 */
const MERGE = 2.5;

/** Outer lines start a little later, so they arrive last. */
const lagOf = (index: number) => HERO.lineLag * (Math.abs(index - MID) / MID);

/** How far line `index` has converged at clock value `value`: its eased progress and its tip (0 spread, 1 on the point). */
function progress(value: number, index: number) {
  const local = easeInOut(clamp01((value - lagOf(index)) / (1 - HERO.lineLag)));
  return { local, tip: smoothstep(local * (1 + SWEEP)) };
}

/** How far line `index`'s tail is from the center line at clock value `value`. */
const distance = (value: number, index: number) =>
  Math.abs(RIGHT.offsets[index] - RIGHT.point.y) * (1 - progress(value, index).tip);

/** 0 → 1 as a tail closes the last MERGE units to the center line: it hands over to the single line. */
const merged = (value: number, index: number) => smoothstep(1 - distance(value, index) / MERGE);

type LineProps = { offset: number; index: number; t: MotionValue<number> };

/** The part of a line from the D to the point, converging (clipped to leave the gap at the D). */
function Head({ offset, index, t, start }: LineProps & { start?: number }) {
  const d = useTransform(t, (value: number) => {
    const { local } = progress(value, index);
    return rightLinePath(offset, (u) => smoothstep(local * (1 + SWEEP) - (1 - u) * SWEEP), start);
  });
  return <motion.path d={d} />;
}

/**
 * The part of a line from the point to the right edge. It rides at the height
 * of the line's tip, so it starts spread like the left side and settles onto
 * the center line as the line arrives; there it is the same stroke as the
 * single line, so it fades out as the single line takes over.
 */
function Tail({ offset, index, t }: LineProps) {
  const { point } = RIGHT;
  const d = useTransform(t, (value: number) => {
    const y = point.y + (offset - point.y) * (1 - progress(value, index).tip);
    return `M${point.x} ${Math.round(y * 100) / 100}H${RIGHT.end}`;
  });
  const opacity = useTransform(t, (value: number) => 1 - merged(value, index));
  return <motion.path d={d} style={{ opacity }} />;
}

/** The single line fades in exactly as the line nearest the center fades out onto it. */
const NEAREST = Math.floor(MID);

/** The right-hand lines at clock `t`. `clip` keeps the gap at the D; tails and the single line run past it. */
export function ConvergingLines({ t, clip, start }: { t: MotionValue<number>; clip: { clipPath?: string; mask?: string }; start?: number }) {
  const singleOpacity = useTransform(t, (value: number) => merged(value, NEAREST));
  return (
    <g className="hero-anim" fill="none" {...LINE_STROKE}>
      <g {...clip}>
        {RIGHT.offsets.map((offset, i) => (
          <Head key={offset} offset={offset} index={i} t={t} start={start} />
        ))}
      </g>
      {RIGHT.offsets.map((offset, i) => (
        <Tail key={offset} offset={offset} index={i} t={t} />
      ))}
      <motion.path d={`M${RIGHT.point.x} ${RIGHT.point.y}H${RIGHT.end}`} style={{ opacity: singleOpacity }} />
    </g>
  );
}

/** Plays the convergence once when `play` turns true. `done` hands over to the static copy, identical to the last frame. */
export function useConvergence(play: boolean) {
  const [done, setDone] = useState(false);
  const t = useMotionValue(0);
  useEffect(() => {
    if (!play || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lines = animate(t, 1, { delay: HERO.delay, duration: HERO.duration, ease: "linear" });
    let active = true;
    lines.then(() => active && setDone(true));
    return () => {
      active = false;
      lines.stop();
    };
  }, [t, play]);
  return { t, done };
}

/** Left lines end here, hidden behind the clip or mask at the H. */
const LEFT_END = 240;

/** Moves the ripple in every `data-ripple` line of a logo drawing, only as far left as the screen shows. */
export function flowLeftLines(seconds: number, element: Element) {
  const matrix = (element as SVGSVGElement).getScreenCTM();
  if (!matrix) return;
  const from = Math.max(HERO_LOGO.left, Math.floor(-matrix.e / matrix.a) - 14);
  element.querySelectorAll("[data-ripple]").forEach((path, i) => {
    path.setAttribute("d", ripplePath(i, from, LEFT_END, seconds * AMBIENT.ripple));
  });
}

/**
 * Home hero logo. At the start all 22 right-hand lines run, spread and
 * parallel, to the right edge, like the left side. On load they pull into one
 * point (outer lines last) and their tails settle onto the center line and
 * merge into the single straight line. The left lines keep flowing slowly
 * toward the HD. `art` is the static artwork from HeroLogoArt, rendered on the
 * server. The animated lines only show when JavaScript runs and motion is
 * allowed (`hero-anim`, see globals.css); otherwise the finished copy shows.
 */
export function HeroLogo({
  art,
  className,
  style,
}: {
  art: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const { t, done } = useConvergence(true);
  useAmbient(ref, flowLeftLines);

  return (
    <svg
      ref={ref}
      viewBox={HERO_LOGO.viewBox}
      style={style}
      fill="currentColor"
      className={className}
      data-hero-done={done || undefined}
      aria-hidden="true"
      focusable="false"
    >
      {art}
      <ConvergingLines t={t} clip={{ clipPath: "url(#hero-clip-right)" }} />
    </svg>
  );
}
