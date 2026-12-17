"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type approachJson from "../../content/pages/approach.json";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT, LENS } from "@/lib/motion";
import { edit } from "@/lib/tina-live";
import { lensIllustrations } from "./LensIllustrations";

type Lens = (typeof approachJson.lenses)[number];
type Circle = { x: number; y: number; r: number };
type Layout = { lenses: Circle[]; lines: number[] };

const LINES = 10;
const STEP = 12;
/** Below this the lenses sit two by two and the text goes underneath. */
const WIDE = 768;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Largest radius each layout uses. A lens is drawn at this size and only ever scaled down, so it stays crisp. */
const fullRadius = (width: number) => (width >= WIDE ? Math.min(190, width * 0.17) : 104);

/** Where every lens and line sits. With `active` set, that lens comes forward and the rest wait, small, to the side. */
function arrange(count: number, active: number | null, width: number, height: number): Layout {
  const wide = width >= WIDE;
  const wrap = Math.min(width - (wide ? 64 : 40), 1136);
  const left = (width - wrap) / 2;
  const big = fullRadius(width);
  const band = (y: number, gap: number) => Array.from({ length: LINES }, (_, j) => y + (j - (LINES - 1) / 2) * gap);

  if (active === null) {
    if (wide) {
      const r = Math.min(118, wrap / count / 2 - 12);
      const y = height * 0.44;
      return { lenses: Array.from({ length: count }, (_, i) => ({ x: left + (wrap * (i + 0.5)) / count, y, r })), lines: band(y, 19) };
    }
    const r = Math.min(74, wrap / 4 - 6);
    const row = (i: number) => height * (i < 2 ? 0.2 : 0.66);
    return {
      lenses: Array.from({ length: count }, (_, i) => ({ x: left + wrap * (i % 2 ? 0.76 : 0.24), y: row(i), r })),
      lines: Array.from({ length: LINES }, (_, j) => row(j % 2 ? 2 : 0) + (Math.floor(j / 2) - 2) * 22),
    };
  }

  const y = wide ? height / 2 : big + 12;
  const waiting = Array.from({ length: count }, (_, i) => i).filter((i) => i !== active);
  const small = wide ? 34 : 26;
  return {
    lenses: Array.from({ length: count }, (_, i) => {
      if (i === active) return { x: wide ? left + wrap * 0.22 : width / 2, y, r: big };
      const place = waiting.indexOf(i);
      return wide
        ? { x: left + wrap * 0.5 + small + place * 150, y: height - 74, r: small }
        : { x: width / 2 + (place - (waiting.length - 1) / 2) * 88, y: height - small - 8, r: small };
    }),
    lines: band(y, wide ? 30 : 17),
  };
}

const blend = (a: Layout, b: Layout, t: number): Layout => ({
  lenses: b.lenses.map((to, i) => {
    const from = a.lenses[i] ?? to;
    return { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), r: mix(from.r, to.r, t) };
  }),
  lines: b.lines.map((to, j) => mix(a.lines[j] ?? to, to, t)),
});

/** A rippling line that straightens, and spreads slightly, wherever it passes behind a lens. */
function drawLine(j: number, layout: Layout, width: number, seconds: number) {
  const base = layout.lines[j];
  let d = "";
  for (let x = -STEP; x <= width + STEP; x += STEP) {
    const ripple = 15 * Math.sin(x / 88 - seconds * AMBIENT.reach + j * 0.22) + 7 * Math.sin(x / 41 - seconds * AMBIENT.reach * 1.3 + j * 0.5);
    let calm = 0;
    let push = 0;
    for (const lens of layout.lenses) {
      const near = 1 - Math.hypot(x - lens.x, base - lens.y) / (lens.r * 1.3);
      if (near <= 0) continue;
      const pull = smooth(Math.min(1, near * 2.2));
      calm = Math.max(calm, pull);
      push += (base - lens.y) * 0.22 * pull;
    }
    d += `${d ? "L" : "M"}${x} ${(base + ripple * (1 - calm) + push).toFixed(1)}`;
  }
  return d;
}

/**
 * The four lenses as real ones (CLAUDE.md "Lenses"). Rippling lines run behind
 * four glass circles and go straight wherever they pass through one. Each lens
 * holds its drawing out of focus; picking it brings it forward, turns its
 * focus ring, and pulls it sharp, with the text beside it.
 */
export function LensRow({ lenses, label, resetLabel, resetEdit }: {
  lenses: Lens[];
  /** Names the group for screen readers. */
  label: string;
  resetLabel: string;
  resetEdit?: { "data-tina-field"?: string };
}) {
  const frame = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const names = useRef<(HTMLSpanElement | null)[]>([]);
  const motion = useRef<{ from: Layout | null; to: Layout | null; now: Layout | null; start: number | null }>({ from: null, to: null, now: null, start: 0 });
  const [active, setActive] = useState<number | null>(null);
  const activeRef = useRef<number | null>(null);
  const count = lenses.length;

  const draw = useCallback((seconds: number) => {
    const box = frame.current;
    const m = motion.current;
    if (!box || !m.from || !m.to) return;
    m.start ??= performance.now();
    const t = ease(Math.min(1, Math.max(0, (performance.now() - m.start) / 1000 / LENS.focus)));
    const now = t >= 1 ? m.to : blend(m.from, m.to, t);
    m.now = now;
    const width = box.clientWidth;
    const full = fullRadius(width);
    box.querySelectorAll("[data-line]").forEach((path, j) => path.setAttribute("d", drawLine(j, now, width, seconds)));
    now.lenses.forEach(({ x, y, r }, i) => {
      const button = buttons.current[i];
      const name = names.current[i];
      if (button) button.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${r / full})`;
      if (name) name.style.transform = `translate(${x}px, ${y + r + 14}px) translateX(-50%)`;
    });
  }, []);

  useEffect(() => {
    const box = frame.current;
    if (!box) return;
    const fit = () => {
      const to = arrange(count, activeRef.current, box.clientWidth, box.clientHeight);
      motion.current = { from: to, to, now: to, start: -1e6 };
      box.style.setProperty("--lens", `${fullRadius(box.clientWidth) * 2}px`);
      draw(0);
      box.dataset.ready = "";
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    fit();
    return () => observer.disconnect();
  }, [count, draw]);

  useAmbient(frame, draw);

  const pick = (next: number | null) => {
    const box = frame.current;
    if (!box || next === activeRef.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = arrange(count, next, box.clientWidth, box.clientHeight);
    activeRef.current = next;
    motion.current = { from: motion.current.now ?? to, to, now: motion.current.now, start: still ? -1e6 : null };
    if (still) draw(0);
    setActive(next);
  };

  const reset = () => {
    const last = activeRef.current;
    pick(null);
    if (last !== null) buttons.current[last]?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={frame}
      role="group"
      aria-label={label}
      data-open={active !== null || undefined}
      onKeyDown={(event) => event.key === "Escape" && reset()}
      className="lens-row relative h-[35rem] w-full overflow-hidden md:h-[31rem]"
    >
      <svg className="lens-row-lines absolute inset-0 size-full text-purple" fill="none" aria-hidden="true" focusable="false">
        {Array.from({ length: LINES }, (_, j) => (
          <path key={j} data-line="" stroke="currentColor" strokeWidth={0.75} />
        ))}
      </svg>

      {lenses.map((lens, i) => {
        const Illustration = lensIllustrations[i % lensIllustrations.length];
        return (
          <button
            key={i}
            ref={(element) => {
              buttons.current[i] = element;
            }}
            type="button"
            aria-label={lens.name}
            aria-pressed={active === i}
            onClick={() => (active === i ? reset() : pick(i))}
            className="lens-glass group absolute top-0 left-0 size-(--lens) cursor-pointer rounded-full text-purple"
          >
            <LensRing />
            <Illustration className="lens-picture absolute top-1/2 left-1/2 w-[58%] -translate-1/2" />
          </button>
        );
      })}

      {lenses.map((lens, i) => (
        <span
          key={i}
          ref={(element) => {
            names.current[i] = element;
          }}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-0 left-0 whitespace-nowrap text-charcoal transition-[opacity,font-size] duration-700",
            active === null ? "font-medium" : cn("text-sm max-md:opacity-0", active === i && "opacity-0"),
          )}
        >
          {lens.name}
        </span>
      ))}

      <div aria-live="polite" className="pointer-events-none absolute inset-0">
        <div className="page-wrap grid pt-[15.5rem] md:pt-14">
          {lenses.map((lens, i) => (
            <div
              key={i}
              aria-hidden={active !== i}
              className={cn(
                "col-start-1 row-start-1 ease-out motion-reduce:transition-none max-md:text-center md:ml-[50%]",
                "transition-[opacity,translate,visibility]",
                active === i ? "pointer-events-auto opacity-100 delay-900 duration-700" : "invisible translate-y-3 opacity-0 duration-300",
              )}
            >
              <p className="eyebrow text-purple">Lens {String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-motto text-charcoal" {...edit(lens, "name")}>
                {lens.name}
              </h3>
              <p className="mt-3 font-medium text-charcoal" {...edit(lens, "summary")}>
                {lens.summary}
              </p>
              <p className="mt-2 text-slate max-md:text-base" {...edit(lens, "detail")}>
                {lens.detail}
              </p>
              <button type="button" onClick={reset} className="link-underline mt-4 cursor-pointer text-base text-purple" {...resetEdit}>
                {resetLabel}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The glass: a rim, a focus ring of fine marks that turns, and one curved glint. */
function LensRing() {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" className="absolute inset-0 size-full overflow-visible" aria-hidden="true" focusable="false">
      <circle cx="100" cy="100" r="99" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <g className="lens-focus-ring">
        <circle cx="100" cy="100" r="92" strokeWidth={5} pathLength={720} strokeDasharray="1 9" opacity={0.55} />
        <path d="M100 3V14" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </g>
      <circle cx="100" cy="100" r="85" strokeWidth={0.75} opacity={0.6} vectorEffect="non-scaling-stroke" />
      <path d="M33 78A71 71 0 0 1 70 36" strokeWidth={1} strokeLinecap="round" opacity={0.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
