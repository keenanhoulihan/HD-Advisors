"use client";

import { useId, useState } from "react";
import type aboutJson from "../../content/pages/about.json";
import { CARD_STAGGER } from "@/lib/motion";
import { edit, list } from "@/lib/tina-live";
import { RevealGroup, RevealItem } from "./Reveal";
import { Unfold, UnfoldMark } from "./Unfold";

/** Core competencies: three big lines that open one at a time. The first starts open, to show there is more inside. */
export function Competencies({ columns }: { columns: (typeof aboutJson)["competencies"] }) {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <RevealGroup stagger={CARD_STAGGER} className="mt-10 sm:mt-12">
      {list(columns).map((column, i) => {
        const expanded = open === i;
        const panelId = `${baseId}-${i}`;
        return (
          <RevealItem key={i} className="border-b border-purple/25">
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : i)}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left sm:py-7"
              >
                <span className="text-h3 text-charcoal transition-colors duration-200 ease-out group-hover:text-purple sm:text-[2rem]" {...edit(column, "title")}>
                  {column.title}
                </span>
                <UnfoldMark open={expanded} className="sm:size-6" />
              </button>
            </h3>
            <Unfold open={expanded} id={panelId}>
              <ul className="flex flex-wrap gap-2.5 pt-1 pb-8 sm:gap-3 sm:pb-10">
                {list(column.items).map((item, j) => (
                  <li
                    key={j}
                    className="unfold-item rounded-3xl border border-purple/35 bg-white/45 px-5 py-2 text-base text-charcoal sm:px-6 sm:py-2.5 sm:text-body"
                    style={{ "--i": j } as React.CSSProperties}
                    {...edit(column, "items", j)}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Unfold>
          </RevealItem>
        );
      })}
    </RevealGroup>
  );
}
