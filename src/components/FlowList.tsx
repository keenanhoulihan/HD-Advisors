"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT } from "@/lib/motion";

/** Hairlines per branch. */
const STRANDS = 3;
const STEPS = 34;

type Layout = { width: number; height: number; rows: number[] };

const smooth = (t: number) => t * t * (3 - 2 * t);

/** One strand from the shared start to row y, drawn as far as `grown`. Strands part in the middle and meet again at the end. */
function strand(layout: Layout, from: "top" | "side", y: number, k: number, branch: number, seconds: number, grown: number) {
  const { width, height } = layout;
  const t = seconds * AMBIENT.reach;
  // Side by side at the top, deepest branch outermost, so stems never stack or cross.
  const start = 2 + (layout.rows.length - 1 - branch) * 4 + k * 1.3;
  const points = from === "top" ? [start, 0, start, y * 0.85, width * 0.35, y, width, y] : [0, height / 2, width * 0.55, height / 2, width * 0.45, y, width, y];
  let d = "";
  const last = Math.max(1, Math.ceil(STEPS * grown));
  for (let i = 0; i <= last; i++) {
    const u = Math.min(i / STEPS, grown);
    const v = 1 - u;
    const a = v * v * v;
    const b = 3 * v * v * u;
    const c = 3 * v * u * u;
    const e = u * u * u;
    const open = Math.sin(Math.PI * u) * Math.min(1, width / 160);
    const wave = (k - (STRANDS - 1) / 2) * 5 + 4.5 * Math.sin(u * 9 - t * 1.6 + branch * 0.9 + k * 0.5);
    const x = a * points[0] + b * points[2] + c * points[4] + e * points[6] + (from === "top" ? wave * open * v : 0);
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${(a * points[1] + b * points[3] + c * points[5] + e * points[7] + wave * open).toFixed(1)}`;
  }
  return d;
}

/**
 * A list where every item hangs on its own flowing line, all running out of
 * one point: from the title above (`top`) or from the text beside it (`side`).
 * Opening it lets the lines run out to the items.
 */
export function FlowList({ from = "top", open = true, count, className, listClassName, children }: {
  from?: "top" | "side";
  open?: boolean;
  count: number;
  /** Sets the room for the lines through --lines. */
  className?: string;
  listClassName?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const layout = useRef<Layout | null>(null);
  const progress = useRef(0);
  const isOpen = useRef(open);

  useEffect(() => {
    isOpen.current = open;
  }, [open]);

  const paint = useCallback(
    (element: Element, seconds: number, p: number) => {
      const at = layout.current;
      if (!at) return;
      element.querySelectorAll("[data-strand]").forEach((path, n) => {
        const branch = Math.floor(n / STRANDS);
        const y = at.rows[branch];
        if (y === undefined) return;
        const lag = at.rows.length > 1 ? (branch / (at.rows.length - 1)) * 0.3 : 0;
        path.setAttribute("d", strand(at, from, y, n % STRANDS, branch, seconds, smooth(Math.min(1, Math.max(0, (p - lag) / 0.7)))));
      });
    },
    [from],
  );

  const draw = useCallback(
    (seconds: number, element: Element) => {
      progress.current = isOpen.current ? Math.min(1, progress.current + 1 / 85) : Math.max(0, progress.current - 1 / 40);
      if (progress.current > 0) paint(element, seconds, progress.current);
    },
    [paint],
  );
  useAmbient(ref, draw);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const svg = element.querySelector("svg");
      const items = [...element.querySelectorAll<HTMLElement>("li")];
      if (!svg) return;
      // Each line arrives at the middle of its item's first line of text.
      const rows = items.map((item) => item.offsetTop + Math.min(item.offsetHeight, parseFloat(getComputedStyle(item).lineHeight) || item.offsetHeight) / 2);
      layout.current = { width: svg.clientWidth, height: element.offsetHeight, rows };
      paint(element, 0, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : progress.current);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [paint]);

  return (
    <div ref={ref} className={cn("relative [--lines:3.5rem] sm:[--lines:9rem] lg:[--lines:13rem]", className)}>
      <svg fill="none" stroke="currentColor" strokeWidth={0.75} className="pointer-events-none absolute inset-y-0 left-0 h-full w-(--lines) overflow-visible text-purple" aria-hidden="true" focusable="false">
        {Array.from({ length: count * STRANDS }, (_, n) => (
          <path key={n} data-strand="" opacity={n % STRANDS === 1 ? 0.9 : 0.5} />
        ))}
      </svg>
      <ul className={cn("pl-[calc(var(--lines)+0.9rem)]", listClassName)}>{children}</ul>
    </div>
  );
}
