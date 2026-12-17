"use client";

import Link from "next/link";
import { useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT } from "@/lib/motion";

const LINES = 9;
const WIDTH = 1000;
const HEIGHT = 160;
const STEP = 20;

/** Line i: spread and rippling at the outer edge, calm and together at the button. `near` is 0 at the edge, 1 at the button. */
function line(i: number, seconds: number) {
  let d = "";
  const offset = (i - (LINES - 1) / 2) * 13;
  for (let x = 0; x <= WIDTH; x += STEP) {
    const near = x / WIDTH;
    const open = 1 - near * near * (3 - 2 * near);
    const ripple = 15 * Math.sin(x / 120 - seconds * AMBIENT.reach + i * 0.1) + 6 * Math.sin(x / 61 - seconds * AMBIENT.reach * 1.4 + i * 0.16);
    d += `${d ? "L" : "M"}${x} ${(HEIGHT / 2 + (offset + ripple) * open).toFixed(1)}`;
  }
  return d;
}

const REST = Array.from({ length: LINES }, (_, i) => line(i, 0));

const flow = (seconds: number, element: Element) =>
  element.querySelectorAll("[data-flow]").forEach((path, i) => path.setAttribute("d", line(i % LINES, seconds)));

/** The light on a `reach-out` button follows the pointer. */
export function followPointer(event: React.PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
}

/** Its arrow, whose line draws out on hover. */
export function ReachArrow() {
  return (
    <svg viewBox="0 0 56 12" fill="none" className="relative h-3 w-14" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 6H54" className="reach-arrow-line" />
        <path d="M49 1.5L54.5 6L49 10.5" />
      </g>
    </svg>
  );
}

/**
 * The main invitation, closing every page and, with `compact`, in the home
 * hero: hairlines ripple in from both edges and settle into
 * one soft button. A light follows the pointer across it and the arrow's line
 * draws out on hover (`reach-out` in globals.css).
 */
export function ReachOut({ href, compact = false, children }: { href: string; compact?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useAmbient(ref, flow);
  return (
    <div ref={ref} className={cn("relative flex items-center justify-center overflow-hidden text-purple", compact ? "h-28" : "h-40")}>
      {/* The edge fade is on the lines alone, so it never touches the button. */}
      <div className="reach-lines absolute inset-0">
      {["right-1/2", "left-1/2 -scale-x-100"].map((side) => (
        <svg
          key={side}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          fill="none"
          className={`absolute top-0 h-full w-[max(50%,30rem)] ${side}`}
          aria-hidden="true"
          focusable="false"
        >
          {REST.map((d, i) => (
            <path key={i} data-flow="" d={d} stroke="currentColor" strokeWidth={0.75} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      ))}
      </div>
      <Link
        href={href}
        className={cn(
          "reach-out group relative inline-flex items-center gap-3 overflow-hidden rounded-full text-white",
          compact ? "px-7 py-3.5 text-base sm:px-11 sm:py-4 sm:text-xl" : "px-11 py-5 text-xl sm:px-14 sm:py-6 sm:text-2xl",
        )}
        onPointerMove={followPointer}
      >
        <span className="relative">{children}</span>
        <ReachArrow />
      </Link>
    </div>
  );
}
