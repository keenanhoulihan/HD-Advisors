"use client";

import { useInView } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { SCENE } from "@/lib/motion";
import { sceneFor } from "@/lib/offering-scenes";
import { useSite } from "./SiteLive";

const fills = { paper: "var(--offwhite)", ink: "currentColor" };

/**
 * One offering's line drawing. Acts itself out once when it comes into view
 * and again when tapped, then keeps moving very slightly. The server renders
 * the finished picture, which is also what reduced motion shows.
 */
export function OfferingScene({ drawing, index, className }: { drawing?: string | null; index: number; className?: string }) {
  const { ui } = useSite();
  const ref = useRef<HTMLButtonElement>(null);
  const scene = sceneFor(drawing, index);
  const inView = useInView(ref, { once: true, amount: 0.55 });
  const start = useRef<number | null>(null);

  useEffect(() => {
    if (inView) start.current = performance.now();
  }, [inView]);

  const draw = useCallback(
    (seconds: number, element: Element) => {
      const p = start.current === null ? 0 : Math.min(1, (performance.now() - start.current) / 1000 / SCENE.duration);
      const shapes = scene(p, seconds);
      element.querySelectorAll("path").forEach((path, i) => {
        path.setAttribute("d", shapes[i].d);
        path.style.opacity = `${shapes[i].o ?? 1}`;
      });
    },
    [scene],
  );
  useAmbient(ref, draw);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={ui.replay}
      onClick={() => {
        start.current = performance.now();
      }}
      className={cn("block w-full cursor-pointer text-purple", className)}
    >
      <svg viewBox="0 0 560 400" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className="h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
        {scene(1, 0).map((shape, i) => (
          <path
            key={i}
            d={shape.d}
            fill={shape.fill ? fills[shape.fill] : undefined}
            strokeWidth={shape.thin ? 0.8 : 1.35}
            className={shape.aqua ? "text-aqua" : undefined}
            stroke="currentColor"
            style={{ opacity: shape.o ?? 1 }}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </button>
  );
}
