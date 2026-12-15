"use client";

import { useInView } from "framer-motion";
import { useId, useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { HERO_LOGO, LINE_STROKE, RIGHT, rightLinePath, ripplePath } from "@/lib/hero-logo";
import { MARK_PATH } from "@/lib/logo-paths";
import { ConvergingLines, flowLeftLines, useConvergence } from "./HeroLogo";

/** Just the HD, in the hero drawing's units. The lines overflow it on both sides. */
const VIEW = { x: 231.4, y: 39, width: 386.8, height: 202 };
/** Right lines start inside the D's outer stroke, so none show through its counter. */
const START = 592;

/**
 * The HD with the rippling lines running edge to edge through it: the hero
 * device without the wordmark, for page headers and the closing band. Plays
 * its convergence once, when it comes into view. `className` places and sizes
 * the HD; the parent band must clip sideways (`overflow-x-clip`).
 */
export function LogoLine({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const mask = `logo-line-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const { t, done } = useConvergence(useInView(ref, { once: true, amount: 0.5 }));
  useAmbient(ref, flowLeftLines);
  const gap = { mask: `url(#${mask})` };
  const extent = { x: HERO_LOGO.left, y: -20, width: RIGHT.end - HERO_LOGO.left, height: 320 };

  return (
    <svg
      ref={ref}
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      fill="currentColor"
      className={cn("block h-auto overflow-visible text-purple", className)}
      data-hero-done={done || undefined}
      aria-hidden="true"
      focusable="false"
    >
      {/* Lines stop a hair short of the letters, like the logo file. */}
      <mask id={mask} maskUnits="userSpaceOnUse" {...extent}>
        <rect {...extent} fill="white" />
        <path transform={HERO_LOGO.markTransform} d={MARK_PATH} fill="black" stroke="black" strokeWidth={40} />
      </mask>
      <g fill="none" {...LINE_STROKE} {...gap}>
        {RIGHT.offsets.map((offset, i) => (
          <path key={offset} data-ripple="" d={ripplePath(i, HERO_LOGO.left, 240, 0)} />
        ))}
      </g>
      <g className="hero-static" fill="none" {...LINE_STROKE}>
        <g {...gap}>
          {RIGHT.offsets.map((offset) => (
            <path key={offset} d={rightLinePath(offset, undefined, START)} />
          ))}
        </g>
        <path d={`M${RIGHT.point.x} ${RIGHT.point.y}H${RIGHT.end}`} />
      </g>
      <ConvergingLines t={t} clip={gap} start={START} />
      <path fillRule="evenodd" transform={HERO_LOGO.markTransform} d={MARK_PATH} />
    </svg>
  );
}
