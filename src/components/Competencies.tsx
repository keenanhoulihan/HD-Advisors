"use client";

import { useId, useState } from "react";
import type aboutJson from "../../content/pages/about.json";
import { CARD_STAGGER } from "@/lib/motion";
import { edit, list } from "@/lib/tina-live";
import { FlowList } from "./FlowList";
import { FlowRule } from "./FlowRule";
import { RevealGroup, RevealItem } from "./Reveal";
import { Unfold, UnfoldMark } from "./Unfold";

/** Core competencies: three big lines that open one at a time, all closed at first. Opening one lets lines run out of its title to each item. */
export function Competencies({ columns }: { columns: (typeof aboutJson)["competencies"] }) {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <RevealGroup stagger={CARD_STAGGER} className="mt-8 sm:mt-10">
      {list(columns).map((column, i) => {
        const expanded = open === i;
        const panelId = `${baseId}-${i}`;
        const items = list(column.items);
        return (
          <RevealItem key={i}>
            {i > 0 && <FlowRule phase={i * 5} />}
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : i)}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left sm:py-6"
              >
                <span className="text-h3 text-charcoal transition-colors duration-200 ease-out group-hover:text-purple sm:text-[2rem]" {...edit(column, "title")}>
                  {column.title}
                </span>
                <UnfoldMark open={expanded} className="sm:size-6" />
              </button>
            </h3>
            <Unfold open={expanded} id={panelId}>
              <FlowList open={expanded} count={items.length} className="pb-10" listClassName="space-y-5 pt-6 sm:space-y-6">
                {items.map((item, j) => (
                  <li key={j} className="unfold-item text-lg leading-snug text-charcoal sm:text-[1.375rem]" style={{ "--i": j } as React.CSSProperties} {...edit(column, "items", j)}>
                    {item}
                  </li>
                ))}
              </FlowList>
            </Unfold>
          </RevealItem>
        );
      })}
    </RevealGroup>
  );
}
