"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/cn";

const RINGS = [34, 50, 66, 82, 98, 114];

/**
 * Coming soon, literally on the horizon: one thin line, with a sun part way up
 * for each offering. They rise when the section comes into view (`.horizon` in
 * globals.css). Each child is the text under its sun.
 */
export function Horizon({ children }: { children: React.ReactNode[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  return (
    <ul ref={ref} data-risen={inView || undefined} className={cn("horizon grid gap-y-16", children.length > 1 && "md:grid-cols-2")}>
      {children.map((child, i) => (
        <li key={i} className="text-center">
          <svg viewBox="0 0 320 122" fill="none" stroke="currentColor" className="mx-auto block h-auto w-full max-w-sm overflow-hidden text-purple" aria-hidden="true" focusable="false">
            <g className="horizon-sun" style={{ transitionDelay: `${i * 0.35}s` }}>
              {RINGS.map((r, j) => (
                <circle key={r} cx="160" cy="122" r={r} strokeWidth={j ? 0.8 : 1.35} opacity={1 - j * 0.14} className={j ? undefined : "text-aqua"} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
          </svg>
          <div className="border-t border-purple/60 px-4 pt-8">{child}</div>
        </li>
      ))}
    </ul>
  );
}
