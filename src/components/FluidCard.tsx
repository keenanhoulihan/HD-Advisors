"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT } from "@/lib/motion";

const LINES = 7;
const TAU = Math.PI * 2;

type Edge = { x: number; y: number; nx: number; ny: number }[];

/** Points along a rounded rectangle with the direction pointing out, so ripples can push straight in or out. */
function edgeOf(width: number, height: number): Edge {
  const r = Math.min(64, width / 4, height / 4);
  const across = width - 2 * r;
  const down = height - 2 * r;
  const arc = (Math.PI / 2) * r;
  const around = 2 * (across + down) + 4 * arc;
  const count = Math.round(around / 9);
  const sides = [
    { length: across, x: r, y: 0, angle: -Math.PI / 2 },
    { length: down, x: width, y: r, angle: 0 },
    { length: across, x: width - r, y: height, angle: Math.PI / 2 },
    { length: down, x: 0, y: height - r, angle: Math.PI },
  ];
  return Array.from({ length: count }, (_, i) => {
    let at = (i / count) * around;
    for (const side of sides) {
      const nx = Math.cos(side.angle);
      const ny = Math.sin(side.angle);
      if (at < side.length) return { x: side.x - ny * at, y: side.y + nx * at, nx, ny };
      at -= side.length;
      if (at < arc) {
        const a = side.angle + at / r;
        const cx = side.x - ny * side.length - nx * r;
        const cy = side.y + nx * side.length - ny * r;
        return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
      }
      at -= arc;
    }
    return { x: r, y: 0, nx: 0, ny: -1 };
  });
}

/**
 * Line i around the card. The lines fan apart on one part of the edge and come
 * together on the rest, and the open part drifts slowly around. `loose` is 1
 * at rest and 0 when the card is picked, when all of them are one clean line.
 */
function outline(edge: Edge, i: number, seconds: number, loose: number, size: number) {
  const waves = Math.max(3, Math.round(edge.length / 30));
  const t = seconds * AMBIENT.reach;
  let d = "";
  edge.forEach(({ x, y, nx, ny }, k) => {
    const u = (k / edge.length) * TAU;
    // Never fully closed: stacked hairlines read as one thick line.
    const open = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(u - t * 0.35 + 2.4)) ** 1.5;
    const ripple = 4.5 * Math.sin(u * waves - t * 1.3 + i * 0.22) + 2.5 * Math.sin(u * (waves * 2 - 1) + t + i * 0.3);
    const push = loose * size * ((i - (LINES - 1) / 2) * 4.6 * open + ripple * (0.3 + 0.7 * open));
    d += `${k ? "L" : "M"}${(x + nx * push).toFixed(1)} ${(y + ny * push).toFixed(1)}`;
  });
  return `${d}Z`;
}

/**
 * A card with a liquid edge: hairlines ripple around it and settle into one
 * crisp line when it is hovered or focused. Complexity into clarity, in a card.
 */
export function FluidCard({ className, phase = 0, children }: { className?: string; /** Offsets the motion, so neighbors never move in step. */ phase?: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const edge = useRef<Edge>([]);
  const size = useRef(1);
  const loose = useRef(1);

  const draw = useCallback(
    (seconds: number, element: Element) => {
      if (!edge.current.length) return;
      const calm = element.matches(":hover, :focus-within");
      loose.current += ((calm ? 0 : 1) - loose.current) * 0.06;
      element.querySelectorAll<SVGPathElement>("[data-edge]").forEach((path, i) => {
        path.setAttribute("d", outline(edge.current, i, seconds + phase, loose.current, size.current));
        if (i !== (LINES - 1) / 2) path.style.opacity = `${Math.min(1, loose.current * 1.4)}`;
      });
    },
    [phase],
  );
  useAmbient(ref, draw);

  // Measure, draw once (all that reduced motion shows), and again whenever the card changes size.
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const { offsetWidth: width, offsetHeight: height } = element;
      edge.current = edgeOf(width, height);
      size.current = width < 480 ? 0.62 : 1;
      element.querySelectorAll("[data-edge]").forEach((path, i) => path.setAttribute("d", outline(edge.current, i, phase, loose.current, size.current)));
      element.dataset.drawn = "";
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [phase]);

  return (
    <div ref={ref} className={cn("fluid-card relative isolate rounded-[4rem] p-9 sm:p-14", className)}>
      <svg fill="none" className="absolute inset-0 -z-10 size-full overflow-visible text-purple" aria-hidden="true" focusable="false">
        {Array.from({ length: LINES }, (_, i) => (
          <path key={i} data-edge="" stroke="currentColor" strokeWidth={0.75} className={i === (LINES - 1) / 2 ? "fluid-card-fill" : undefined} />
        ))}
      </svg>
      {children}
    </div>
  );
}
