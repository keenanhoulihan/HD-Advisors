"use client";

import { useId, useState } from "react";
import type { resume } from "@/content/about";
import { cn } from "@/lib/cn";
import { edit, list } from "@/lib/tina-live";
import { Unfold, UnfoldMark } from "./Unfold";

/**
 * "What I've Done": a vertical timeline, newest first. Each entry is a real
 * button (aria-expanded) that opens its detail in place. The most recent entry
 * is the one aqua accent.
 */
export function ResumeTimeline({ content }: { content: (typeof resume)["timeline"] }) {
  const baseId = useId();
  const entries = list(content.entries);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div>
      <p className="text-slate" {...edit(content, "intro")}>
        {content.intro}
      </p>

      <ol className="relative mt-8 border-l-[1.5px] border-lavender pl-6 sm:pl-10">
        {entries.map((entry, i) => {
          const expanded = open === i;
          const latest = i === 0; // Kate lists newest first (Dec 2026)
          const panelId = `${baseId}-entry-${i}`;
          return (
            <li key={i} className="relative pb-2 last:pb-0">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-[1.55rem] -left-[calc(1.5rem+5.75px)] size-2.5 rounded-full ring-4 ring-offwhite sm:-left-[calc(2.5rem+5.75px)]",
                  latest ? "bg-aqua" : "bg-purple",
                )}
              />
              <h3>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? null : i)}
                  className="group flex w-full cursor-pointer items-start justify-between gap-6 py-4 text-left"
                >
                  <span
                    {...edit(entry, "organization")}
                    className="block text-lg leading-snug font-semibold text-charcoal transition-colors duration-200 ease-out group-hover:text-purple sm:text-xl"
                  >
                    {entry.organization}
                  </span>
                  <UnfoldMark open={expanded} className="mt-1" />
                </button>
              </h3>

              <Unfold open={expanded} id={panelId}>
                <div className="max-w-2xl pb-7">
                  <p className="text-sm text-slate" {...edit(entry, "location")}>
                    {entry.location}
                  </p>
                  <p className="mt-2 text-charcoal" {...edit(entry, "description")}>
                    {entry.description}
                  </p>
                  {(entry.isBoard || list(entry.lenses).length > 0) && (
                    <ul aria-label="Tags" className="mt-5 flex flex-wrap gap-2">
                      {entry.isBoard && (
                        <li className="rounded-full bg-purple px-3 py-1 text-xs font-medium tracking-wide text-white">
                          Board and civic
                        </li>
                      )}
                      {list(entry.lenses).map((lens) => (
                        <li
                          key={lens}
                          className="rounded-full border border-purple px-3 py-1 text-xs font-medium tracking-wide text-purple"
                        >
                          {lens}
                        </li>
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
  );
}
