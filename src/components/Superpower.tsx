"use client";

import { useInView } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAmbient } from "@/lib/ambient";
import { MOMENT } from "@/lib/motion";
import { useSite } from "./SiteLive";

const LINES = 16;
const WIDTH = 600;
const HEIGHT = 220;
const CENTER = HEIGHT / 2;
/** Where the lines have become one, as a share of the width. */
const MEET = 0.62;

const smooth = (t: number) => t * t * (3 - 2 * t);
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const rowY = (row: number, rows: number) => ((row + 0.5) / rows) * HEIGHT;

/** Line i, from its facet's dot to the right edge. `clear` runs from 0 (tangled) to 1 (one line). */
function line(i: number, rows: number, clear: number, seconds: number) {
  const start = rowY(i % rows, rows);
  const stray = 14 + ((i * 47) % (HEIGHT - 28));
  // As the lines land on each other only the first carries on, so the single line stays slim.
  const end = i === 0 ? 1 : 1 - (1 - MEET) * smooth(Math.min(1, Math.max(0, (clear - 0.8) / 0.2)));
  const lane = (Math.floor(i / rows) - (LINES / rows - 1) / 2) * 9;
  const steps = 40;
  let d = "";
  for (let s = 0; s <= steps; s++) {
    const x = (s / steps) * end;
    const near = Math.min(1, x / MEET);
    const tangled = start + (stray - start) * smooth(x) + 22 * Math.sin(x * 9 + i * 1.7 + seconds * 0.9) * Math.sin(Math.PI * x);
    const resolved =
      start + (CENTER - start) * smooth(near) + (lane + 4 * Math.sin(x * 10 - seconds * 1.1)) * Math.sin(Math.PI * near) * (1 - near);
    d += `${s ? "L" : "M"}${(x * WIDTH).toFixed(1)} ${(tangled + (resolved - tangled) * clear).toFixed(1)}`;
  }
  return d;
}

/**
 * "My superpower", acted out: tangled lines from every part of an organization
 * pull into one. Plays once on entering view; tapping the drawing plays it
 * again. `facets` are the lens names. Without motion or JavaScript the finished
 * drawing and text simply show (`moment` in globals.css).
 */
export function Superpower({ label, facets, children }: { label: React.ReactNode; facets: string[]; children: React.ReactNode }) {
  const { ui } = useSite();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const [replayed, setReplayed] = useState(false);
  const played = inView && !replayed;
  const rows = Math.max(1, facets.length);
  const clock = useRef({ clear: 0, goal: 0, last: 0 });

  useEffect(() => {
    if (!inView) return;
    // First view: let the tangle register. Replay: wait until it has tangled again.
    const timer = setTimeout(
      () => {
        clock.current.goal = replayed ? 0 : 1;
        if (replayed) setTimeout(() => setReplayed(false), MOMENT.resolve * 1000);
      },
      replayed ? 0 : MOMENT.hold * 1000,
    );
    return () => clearTimeout(timer);
  }, [inView, replayed]);

  const draw = useCallback(
    (seconds: number, element: Element) => {
      const c = clock.current;
      const now = performance.now();
      const step = c.last ? Math.min(0.05, (now - c.last) / 1000) / MOMENT.resolve : 0;
      c.last = now;
      c.clear += Math.sign(c.goal - c.clear) * Math.min(step, Math.abs(c.goal - c.clear));
      const clear = ease(c.clear);
      element.querySelectorAll("[data-flow]").forEach((path, i) => path.setAttribute("d", line(i, rows, clear, seconds)));
    },
    [rows],
  );
  useAmbient(ref, draw);

  return (
    <div ref={ref} className="moment [--text-delay:1.9s]" data-played={played || undefined}>
      {label}
      <button
        type="button"
        aria-label={ui.replay}
        onClick={() => played && setReplayed(true)}
        className="mt-4 flex h-52 w-full cursor-pointer items-stretch text-left sm:h-56"
      >
        <span className="grid shrink-0" style={{ gridTemplateRows: `repeat(${rows}, 1fr)` }}>
          {facets.map((facet, i) => (
            <span key={i} className="flex items-center justify-between gap-3 text-sm whitespace-nowrap text-charcoal sm:gap-4 sm:text-base">
              {facet}
              <span className="size-1.5 rounded-full bg-purple" />
            </span>
          ))}
        </span>
        <span className="relative min-w-0 flex-1 text-purple">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            fill="none"
            className="absolute inset-0 size-full overflow-visible"
            aria-hidden="true"
            focusable="false"
          >
            {Array.from({ length: LINES }, (_, i) => (
              <path key={i} data-flow="" d={line(i, rows, 1, 0)} stroke="currentColor" strokeWidth={0.75} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <span className="moment-end absolute top-1/2 right-0 flex size-6 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-purple max-sm:translate-x-0">
            <span className="size-2 rounded-full bg-purple" />
          </span>
        </span>
      </button>
      <div className="moment-text mt-4 max-w-xl text-charcoal">{children}</div>
    </div>
  );
}
