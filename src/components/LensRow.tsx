"use client";

import { useSite } from "./SiteLive";
import { useCallback, useEffect, useRef, useState } from "react";
import type approachJson from "../../content/pages/approach.json";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT, LENS } from "@/lib/motion";
import { edit } from "@/lib/tina-live";
import { lensIllustrations } from "./LensIllustrations";

type Lens = (typeof approachJson.lenses)[number];
type Circle = { x: number; y: number; r: number };
/** Hairlines running in from a screen edge (x = 0 or the full width) to a lens rim. */
type Flow = { to: number; y: number; show: number };
type Label = { x: number; y: number; show: number };
type Layout = {
  lenses: Circle[];
  labels: Label[];
  left: Flow;
  right: Flow;
  links: number;
  /** The picked lens's empty place in the waiting row, marked with a dot. */
  here: { x: number; y: number } | null;
};

const FLOW_LINES = 9;
const STEP = 8;
/** Below this the lenses sit two by two and the text goes underneath. Matches the lg breakpoint. */
const WIDE = 1024;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const labelsFor = (lenses: Circle[], show: number): Label[] => lenses.map(({ x, y, r }) => ({ x, y: y + r + 12, show }));

/** Where the lenses and lines sit. With `active` set, that lens comes forward and the rest wait in a small row. */
function arrange(count: number, active: number | null, width: number, height: number): Layout {
  const wide = width >= WIDE;
  const wrap = Math.min(width - (wide ? 64 : 40), 1136);
  const left = (width - wrap) / 2;
  const middle = width / 2;

  if (active === null) {
    if (wide) {
      const gap = Math.min(244, width * 0.178);
      const r = gap * 0.42;
      const y = height * 0.42;
      const lenses = Array.from({ length: count }, (_, i) => ({ x: middle + (i - (count - 1) / 2) * gap, y, r }));
      return {
        lenses,
        labels: labelsFor(lenses, 1),
        here: null,
        left: { to: lenses[0].x - r, y, show: 1 },
        right: { to: lenses[count - 1].x + r, y, show: 1 },
        links: 1,
      };
    }
    const r = Math.min(72, wrap / 4 - 10);
    const y = (i: number) => height * (i < 2 ? 0.17 : 0.62);
    const lenses = Array.from({ length: count }, (_, i) => ({ x: middle + (i % 2 ? 1 : -1) * Math.min(wrap * 0.26, 150), y: y(i), r }));
    return {
      lenses,
      labels: labelsFor(lenses, 1),
      here: null,
      left: { to: 0, y: y(0), show: 0 },
      right: { to: width, y: y(0), show: 0 },
      links: 1,
    };
  }

  const r = wide ? Math.min(168, width * 0.14) : 92;
  const y = wide ? height * 0.46 : r + 10;
  const x = wide ? left + wrap * 0.26 : middle;
  const row = Array.from({ length: count }, (_, i) =>
    wide
      ? { x: left + wrap * 0.5 + 44 + i * Math.min(136, wrap * 0.125), y: height - 92, r: 34 }
      : { x: middle + (i - (count - 1) / 2) * 76, y: height - 36, r: 27 },
  );
  return {
    lenses: row.map((place, i) => (i === active ? { x, y, r } : place)),
    labels: labelsFor(row, wide ? 1 : 0),
    here: row[active],
    left: { to: x - r, y, show: 1 },
    right: wide ? { to: width, y, show: 0 } : { to: x + r, y, show: 1 },
    links: 0,
  };
}

const mixFlow = (a: Flow, b: Flow, t: number): Flow => ({ to: mix(a.to, b.to, t), y: mix(a.y, b.y, t), show: mix(a.show, b.show, t) });

const blend = (a: Layout, b: Layout, t: number): Layout => ({
  ...b,
  lenses: b.lenses.map((to, i) => {
    const from = a.lenses[i] ?? to;
    return { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), r: mix(from.r, to.r, t) };
  }),
  left: mixFlow(a.left, b.left, t),
  right: mixFlow(a.right, b.right, t),
  links: mix(a.links, b.links, t),
});

/** Same gesture as the lines into the Reach out button: open and rippling at the edge, one line at the lens. */
function flowLine(i: number, edge: number, flow: Flow, seconds: number) {
  const length = Math.abs(flow.to - edge);
  if (length < STEP) return "";
  const direction = Math.sign(flow.to - edge);
  const offset = (i - (FLOW_LINES - 1) / 2) * 13;
  const steps = Math.ceil(length / STEP);
  let d = "";
  for (let s = 0; s <= steps; s++) {
    const near = s / steps;
    const run = near * length;
    const open = 1 - near * near * (3 - 2 * near);
    const ripple = 13 * Math.sin(run / 84 - seconds * AMBIENT.reach + i * 0.1) + 5 * Math.sin(run / 43 - seconds * AMBIENT.reach * 1.4 + i * 0.16);
    d += `${s ? "L" : "M"}${(edge + direction * run).toFixed(1)} ${(flow.y + (offset + ripple) * open).toFixed(2)}`;
  }
  return d;
}

/**
 * The four lenses as real ones (CLAUDE.md "LensRow"). Hairlines ripple in from
 * both edges, settle into one line, and run through four clear glass circles.
 * Picking a lens brings it forward and turns its focus ring, with the text
 * beside it. Nothing is ever blurred, and no line runs behind a drawing.
 */
export function LensRow({ lenses, label, resetLabel, resetEdit }: {
  lenses: Lens[];
  /** Names the group for screen readers. */
  label: string;
  resetLabel: string;
  resetEdit?: { "data-tina-field"?: string };
}) {
  const { ui } = useSite();
  const frame = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const names = useRef<(HTMLSpanElement | null)[]>([]);
  const motion = useRef<{ from: Layout | null; to: Layout | null; now: Layout | null; start: number | null; traveler: number | null }>({
    from: null,
    to: null,
    now: null,
    start: 0,
    traveler: null,
  });
  const here = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const activeRef = useRef<number | null>(null);
  const count = lenses.length;

  const draw = useCallback((seconds: number) => {
    const box = frame.current;
    const m = motion.current;
    if (!box || !m.from || !m.to) return;
    m.start ??= performance.now();
    const raw = Math.min(1, Math.max(0, (performance.now() - m.start) / 1000 / LENS.focus));
    const now = raw >= 1 ? m.to : blend(m.from, m.to, ease(raw));
    m.now = now;
    const width = box.clientWidth;

    // Only the picked lens travels. Anything else that changes place fades out
    // where it is and back in where it belongs, so nothing slides over anything.
    const leaving = raw < 0.5;
    const at = leaving ? m.from : m.to;
    const fade = raw >= 1 ? 1 : leaving ? Math.max(0, 1 - raw * 4) : Math.max(0, (raw - 0.6) / 0.4);

    now.lenses.forEach((lens, i) => {
      const travels = i === m.traveler;
      const stays = m.from!.lenses[i].x === m.to!.lenses[i].x && m.from!.lenses[i].y === m.to!.lenses[i].y;
      const { x, y, r } = travels ? lens : at.lenses[i];
      const button = buttons.current[i];
      if (button) {
        button.style.width = button.style.height = `${r * 2}px`;
        button.style.transform = `translate(${x - r}px, ${y - r}px)`;
        button.style.opacity = `${travels || stays ? 1 : fade}`;
        button.style.zIndex = travels ? "1" : "";
      }
      const name = names.current[i];
      const label = at.labels[i];
      if (name) {
        name.style.transform = `translate(${label.x}px, ${label.y}px) translateX(-50%)`;
        name.style.opacity = `${(stays ? 1 : fade) * label.show}`;
      }
    });
    if (here.current) {
      const slot = at.here;
      here.current.style.opacity = slot ? `${fade}` : "0";
      if (slot) here.current.style.transform = `translate(${slot.x}px, ${slot.y}px) translate(-50%, -50%)`;
    }

    const sides = [
      [0, now.left],
      [width, now.right],
    ] as const;
    box.querySelectorAll<SVGGElement>("[data-flow]").forEach((group, side) => {
      const [edge, flow] = sides[side];
      // Dips while a lens is on its way, so the lines never point at nothing.
      group.style.opacity = `${flow.show * (raw < 1 ? 1 - 0.9 * Math.sin(Math.PI * raw) : 1)}`;
      if (flow.show > 0.01) group.querySelectorAll("path").forEach((path, i) => path.setAttribute("d", flowLine(i, edge, flow, seconds)));
    });
    const link = box.querySelector<SVGPathElement>("[data-link]");
    if (link) {
      link.style.opacity = `${at.links * fade}`;
      let d = "";
      at.lenses.forEach((lens, i) => {
        const next = at.lenses[i + 1];
        if (next && Math.abs(next.y - lens.y) < 1) d += `M${lens.x + lens.r} ${lens.y}H${next.x - next.r}`;
      });
      link.setAttribute("d", d);
    }
  }, []);

  useEffect(() => {
    const box = frame.current;
    if (!box) return;
    const fit = () => {
      const to = arrange(count, activeRef.current, box.clientWidth, box.clientHeight);
      motion.current = { from: to, to, now: to, start: -1e6, traveler: null };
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
    motion.current = {
      from: motion.current.now ?? to,
      to,
      now: motion.current.now,
      start: still ? -1e6 : null,
      traveler: next ?? activeRef.current,
    };
    activeRef.current = next;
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
      onKeyDown={(event) => event.key === "Escape" && reset()}
      className="lens-row relative h-[33rem] w-full overflow-hidden lg:h-[28rem]"
    >
      <svg className="lens-row-lines absolute inset-0 size-full text-purple" fill="none" stroke="currentColor" strokeWidth={0.75} aria-hidden="true" focusable="false">
        {["left", "right"].map((side) => (
          <g key={side} data-flow={side}>
            {Array.from({ length: FLOW_LINES }, (_, i) => (
              <path key={i} />
            ))}
          </g>
        ))}
        <path data-link="" />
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
            className="lens-glass absolute top-0 left-0 cursor-pointer rounded-full text-purple"
          >
            <LensRing />
            <Illustration className="lens-picture absolute top-1/2 left-1/2 w-[46%] -translate-1/2" />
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
            "pointer-events-none absolute top-0 left-0 whitespace-nowrap transition-colors duration-500",
            active === null ? "font-medium" : "text-sm",
            active === i ? "text-purple" : "text-charcoal",
          )}
        >
          {lens.name}
        </span>
      ))}

      <span ref={here} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 size-2 rounded-full bg-purple opacity-0" />

      <div aria-live="polite" className="pointer-events-none absolute inset-0">
        <div className="page-wrap grid pt-[14rem] lg:pt-10">
          {lenses.map((lens, i) => (
            <div
              key={i}
              aria-hidden={active !== i}
              className={cn(
                "col-start-1 row-start-1 ease-out motion-reduce:transition-none max-lg:text-center lg:ml-[50%]",
                "transition-[opacity,translate,visibility]",
                active === i ? "pointer-events-auto opacity-100 delay-900 duration-700" : "invisible translate-y-3 opacity-0 duration-300",
              )}
            >
              <p className="eyebrow text-purple">{ui.lens} {String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-motto text-charcoal" {...edit(lens, "name")}>
                {lens.name}
              </h3>
              <p className="mt-3 font-medium text-charcoal" {...edit(lens, "summary")}>
                {lens.summary}
              </p>
              <p className="mt-2 text-slate max-lg:mx-auto max-lg:max-w-md max-lg:text-base" {...edit(lens, "detail")}>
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

/** The glass: a fine rim, and a focus ring of small marks that turns. */
function LensRing() {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" className="absolute inset-0 size-full overflow-visible" aria-hidden="true" focusable="false">
      <circle cx="100" cy="100" r="99.5" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <g className="lens-focus-ring">
        <circle cx="100" cy="100" r="90" strokeWidth={5} pathLength={720} strokeDasharray="0.8 11.2" opacity={0.6} />
        <path d="M100 5V17" strokeWidth={1.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
