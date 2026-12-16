"use client";

import { useState } from "react";
import type homeJson from "../../content/pages/home.json";
import { cn } from "@/lib/cn";
import { edit, list } from "@/lib/tina-live";
import { RevealGroup, RevealItem } from "./Reveal";
import { sectionBackground, type SectionBg } from "./Section";

type Shift = typeof homeJson.shift;

/**
 * "From Reactive to Intentional". One switch sends a soft gradient across the
 * whole band: the new color arrives from the left, the old words fade out just
 * ahead of it and the new ones fade in just behind. Everything follows one
 * animated CSS value, --wipe (globals.css), so color, text, and dot never
 * drift apart. `header` is the section header.
 */
export function ShiftFlip({
  shift,
  bg,
  blendTo,
  header,
}: {
  shift: Shift;
  bg: SectionBg;
  blendTo: SectionBg;
  header: React.ReactNode;
}) {
  const [on, setOn] = useState(false);
  return (
    <section
      className="shift-flip relative isolate overflow-hidden py-20 sm:py-28"
      data-on={on || undefined}
      style={sectionBackground(bg, blendTo)}
    >
      <div aria-hidden="true" className="shift-color absolute inset-0 -z-10">
        <div className="shift-in h-full" />
      </div>
      <div className="page-wrap">{header}</div>
      <RevealGroup className="mt-12 sm:mt-16">
        <RevealItem className="page-wrap">
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={`${shift.reactive.title}, ${shift.intentional.title}`}
            onClick={() => setOn(!on)}
            className="group flex w-full max-w-xl cursor-pointer items-center gap-5 py-3 text-base sm:gap-7"
          >
            <span className={cn("transition-colors duration-700", on ? "text-charcoal/70" : "text-purple")}>{shift.reactive.title}</span>
            <span className="relative h-6 flex-1">
              <span className="absolute top-1/2 right-0 left-0 h-px bg-lavender" />
              <span className="shift-trail absolute top-1/2 right-0 left-0 h-px origin-left bg-purple" />
              <span className="shift-dot absolute top-1/2 flex size-6 -translate-1/2 items-center justify-center rounded-full border border-purple transition-[scale] duration-300 ease-out group-hover:scale-125">
                <span className="size-2 rounded-full bg-purple" />
              </span>
            </span>
            <span className={cn("transition-colors duration-700", on ? "text-purple" : "text-charcoal/70")}>{shift.intentional.title}</span>
          </button>
        </RevealItem>
        {/* Both sides share one full-width cell, so their fades line up with the color behind them. */}
        <RevealItem className="mt-10 grid sm:mt-14">
          <Side panel={shift.reactive} className="shift-out text-charcoal" />
          <Side panel={shift.intentional} className="shift-in text-purple" />
        </RevealItem>
      </RevealGroup>
    </section>
  );
}

function Side({ panel, className }: { panel: Shift["reactive"]; className: string }) {
  return (
    <div className={cn("col-start-1 row-start-1", className)}>
      <div className="page-wrap grid gap-8 md:grid-cols-[2fr_3fr] md:gap-16">
        <div>
          <p className="eyebrow" {...edit(panel, "label")}>
            {panel.label}
          </p>
          <h3 className="mt-4 text-h2" {...edit(panel, "title")}>
            {panel.title}
          </h3>
        </div>
        <ul>
          {list(panel.points).map((point, i) => (
            <li key={i} className="border-t border-current/20 py-4 last:border-b" {...edit(panel, "points", i)}>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
