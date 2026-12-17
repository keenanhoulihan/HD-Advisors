"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { resume } from "@/content/about";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT } from "@/lib/motion";
import { edit, list } from "@/lib/tina-live";
import { useSite } from "./SiteLive";
import { Unfold, UnfoldMark } from "./Unfold";

const STRANDS = 5;
const MIDDLE = 24;
/** Where a dot sits below the top of its entry, and the height of a closed entry's row. */
const DOT = 34;

/** Draws the current down the left side. It widens beside the open entry, so it follows the entry as it unfolds. */
function paint(root: Element, seconds: number) {
  const t = seconds * AMBIENT.reach;
  const entries = [...root.querySelectorAll<HTMLElement>("[data-entry]")];
  const last = entries[entries.length - 1];
  if (!last) return;
  const end = last.offsetTop + last.offsetHeight;
  const spots = entries.map((entry) => {
    const panel = entry.querySelector<HTMLElement>(".unfold")?.offsetHeight ?? 0;
    return { top: entry.offsetTop + DOT, length: panel + 24, size: Math.min(1, panel / 130) };
  });
  const xAt = (y: number, k: number) => {
    let open = 0.42; // Never fully closed, or the hairlines stack into a thick line.
    for (const { top, length, size } of spots) if (size > 0 && y > top && y < top + length) open += size * Math.sin((Math.PI * (y - top)) / length);
    return MIDDLE + ((k - (STRANDS - 1) / 2) * 6 * open + (4 + 4 * open) * Math.sin(y / 62 - t * 1.4 + k * 0.28 * (0.5 + open)));
  };
  root.querySelectorAll("[data-current]").forEach((path, k) => {
    let d = "";
    for (let y = 0; y <= end; y += 8) d += `${y ? "L" : "M"}${xAt(y, k).toFixed(1)} ${y}`;
    path.setAttribute("d", d);
  });
  root.querySelectorAll<HTMLElement>("[data-dot]").forEach((dot, i) => {
    dot.style.transform = `translate(${(xAt(spots[i].top, (STRANDS - 1) / 2) - MIDDLE).toFixed(1)}px, 0)`;
  });
}

/**
 * "What I've Done": Kate's roles and civic work, newest first, floating on a
 * current of hairlines. Each entry is a real button (aria-expanded) that opens
 * its detail in place, and the current swells around it. The most recent entry
 * has the one aqua dot.
 */
export function ResumeTimeline({ content }: { content: (typeof resume)["timeline"] }) {
  const { ui } = useSite();
  const baseId = useId();
  const entries = list(content.entries);
  const [open, setOpen] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useAmbient(ref, useCallback((seconds: number, element: Element) => paint(element, seconds), []));

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Reduced motion never runs the current, so redraw it whenever the list changes size.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let drawn = false;
    const observer = new ResizeObserver(() => {
      if (still.matches || !drawn) paint(element, 0);
      drawn = element.offsetHeight > 0;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div>
      <p className="text-charcoal" {...edit(content, "intro")}>
        {content.intro}
      </p>

      <div ref={ref} className="relative mt-6">
        <svg fill="none" stroke="currentColor" strokeWidth={0.75} className="flow-fade-y pointer-events-none absolute inset-y-0 -left-2 h-full w-12 overflow-visible text-purple sm:left-0" aria-hidden="true" focusable="false">
          {Array.from({ length: STRANDS }, (_, k) => (
            <path key={k} data-current="" opacity={k === (STRANDS - 1) / 2 ? 0.85 : 0.45} />
          ))}
        </svg>
        <ol className="pl-12 sm:pl-20">
          {entries.map((entry, i) => {
            const expanded = open === i;
            const panelId = `${baseId}-entry-${i}`;
            const tags = [...(entry.isBoard ? [ui.board] : []), ...list(entry.lenses)];
            return (
              <li key={i} data-entry="">
                <h3 className="relative">
                  <span
                    data-dot=""
                    aria-hidden="true"
                    className={cn("absolute top-[29px] -left-[37px] size-2.5 rounded-full sm:-left-[61px]", i === 0 ? "bg-aqua" : "bg-purple")}
                  />
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen(expanded ? null : i)}
                    className="group flex w-full cursor-pointer items-start justify-between gap-6 py-5 text-left"
                  >
                    <span
                      {...edit(entry, "organization")}
                      className={cn(
                        "block text-lg leading-snug font-medium transition-colors duration-500 ease-out group-hover:text-purple sm:text-[1.375rem]",
                        expanded ? "text-purple" : "text-charcoal",
                      )}
                    >
                      {entry.organization}
                    </span>
                    <UnfoldMark open={expanded} className="mt-1" />
                  </button>
                </h3>

                <Unfold open={expanded} id={panelId}>
                  <div className="max-w-2xl pb-8">
                    <p className="unfold-item text-base text-charcoal/80" {...edit(entry, "location")}>
                      {entry.location}
                    </p>
                    <p className="unfold-item mt-2 text-charcoal" style={{ "--i": 1.5 } as React.CSSProperties} {...edit(entry, "description")}>
                      {entry.description}
                    </p>
                    {tags.length > 0 && (
                      <ul aria-label={ui.tags} className="unfold-item mt-4 flex flex-wrap gap-x-5 gap-y-1 text-base font-medium text-purple" style={{ "--i": 3 } as React.CSSProperties}>
                        {tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Unfold>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
