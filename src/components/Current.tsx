"use client";

import { useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT } from "@/lib/motion";

const LINES = 16;
const WIDTH = 400;
const HEIGHT = 1000;

/** Line i down the page: loose and wandering at the top, gathered at the bottom. */
function line(i: number, seconds: number) {
  const t = seconds * AMBIENT.reach;
  const off = i - (LINES - 1) / 2;
  let d = "";
  for (let y = 0; y <= HEIGHT; y += 20) {
    const u = y / HEIGHT;
    const open = 0.22 + 0.78 * (1 - u) ** 1.4;
    const x = 215 + 55 * Math.sin(u * 5.2 + 0.6) + off * 13 * open + 22 * open * Math.sin(u * 9 - t * 0.9 + i * 0.13) + 8 * Math.sin(u * 19 - t * 1.2 + i * 0.1);
    d += `${y ? "L" : "M"}${x.toFixed(1)} ${y}`;
  }
  return d;
}

const REST = Array.from({ length: LINES }, (_, i) => line(i, 0));
const flow = (seconds: number, element: Element) => element.querySelectorAll("path").forEach((path, i) => path.setAttribute("d", line(i, seconds)));

/** A tall current of hairlines that runs down beside long text and pulls together on the way: complexity into clarity. Decorative. */
export function Current({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useAmbient(ref, flow);
  return (
    <svg ref={ref} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth={0.75} className={cn("flow-fade-y pointer-events-none overflow-visible text-purple", className)} aria-hidden="true" focusable="false">
      {REST.map((d, i) => (
        <path key={i} d={d} vectorEffect="non-scaling-stroke" opacity={0.6} />
      ))}
    </svg>
  );
}
