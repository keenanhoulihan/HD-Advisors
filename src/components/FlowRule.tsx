"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT } from "@/lib/motion";

const LINES = 5;
const WIDTH = 1000;
const MIDDLE = 16;

/** Line i of the rule. `at` is where the lines open up (0 to 1 across), or null for a light ripple all along. */
function line(i: number, seconds: number, at: number | null) {
  const t = seconds * AMBIENT.reach;
  const off = i - (LINES - 1) / 2;
  let d = "";
  for (let x = 0; x <= WIDTH; x += 10) {
    const u = x / WIDTH;
    // Never fully closed: stacked hairlines read as one thick line.
    const open = at === null ? 0.5 + 0.18 * Math.sin(u * 5 - t * 0.5) : 0.38 + 0.8 * Math.exp(-(((u - at) / 0.13) ** 2));
    const y = off * 3 + 5 * Math.sin(u * 15 - t * 1.2 + i * 0.3) + 2.4 * Math.sin(u * 31 - t * 1.7 + i * 0.36);
    d += `${x ? "L" : "M"}${x} ${(MIDDLE + y * open).toFixed(2)}`;
  }
  return d;
}

/**
 * A divider that never goes straight: a few hairlines rippling slowly. With
 * `at` (the tabs) they open up under one spot and glide when it changes.
 */
export function FlowRule({ at = null, phase = 0, className }: { at?: number | null; phase?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const target = useRef(at);
  const now = useRef(at);

  const draw = useCallback(
    (seconds: number, element: Element) => {
      if (target.current !== null) now.current = (now.current ?? target.current) + (target.current - (now.current ?? target.current)) * 0.08;
      element.querySelectorAll("path").forEach((path, i) => path.setAttribute("d", line(i, seconds + phase, now.current)));
    },
    [phase],
  );
  useAmbient(ref, draw);

  useEffect(() => {
    target.current = at;
    // Without motion nothing glides: the lines are simply under the new spot.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = at;
      ref.current?.querySelectorAll("path").forEach((path, i) => path.setAttribute("d", line(i, phase, at)));
    }
  }, [at, phase]);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${WIDTH} ${MIDDLE * 2}`}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={0.75}
      className={cn("flow-fade-x block h-8 w-full text-purple", className)}
      aria-hidden="true"
      focusable="false"
    >
      {Array.from({ length: LINES }, (_, i) => (
        <path key={i} d={line(i, phase, at)} vectorEffect="non-scaling-stroke" opacity={i === (LINES - 1) / 2 ? 0.85 : 0.45} />
      ))}
    </svg>
  );
}
