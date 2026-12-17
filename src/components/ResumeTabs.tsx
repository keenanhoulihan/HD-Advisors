"use client";

import { motion } from "framer-motion";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { resume as resumeContent } from "@/content/about";
import { cn } from "@/lib/cn";
import { fadeUp } from "@/lib/motion";
import { toParagraphs } from "@/lib/text";
import { edit, list } from "@/lib/tina-live";
import { FlowList } from "./FlowList";
import { FlowRule } from "./FlowRule";
import { ResumeMap } from "./ResumeMap";
import { ResumeTimeline } from "./ResumeTimeline";

type Resume = typeof resumeContent;

/**
 * Kate's interactive bio: Who I Am, Where I've Been (map), What I've Done
 * (timeline). WAI-ARIA tabs: arrow keys, Home, and End move between tabs, and
 * every panel stays in the page so its text is always there for search and
 * screen readers.
 */
export function ResumeTabs({ resume }: { resume: Resume }) {
  const baseId = useId();
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const tabs = [
    { source: resume.whoIAm, panel: <WhoIAm content={resume.whoIAm} /> },
    { source: resume.places, panel: <ResumeMap content={resume.places} /> },
    { source: resume.timeline, panel: <ResumeTimeline content={resume.timeline} /> },
  ];

  const select = (i: number) => {
    const next = (i + tabs.length) % tabs.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: tabs.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key]);
    }
  };

  return (
    <div>
      <div role="tablist" aria-label={resume.title} className="grid grid-cols-3" onKeyDown={onKeyDown}>
        {tabs.map((tab, i) => {
          const selected = i === active;
          return (
            <button
              key={i}
              ref={(node) => {
                tabRefs.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${i}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${i}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "cursor-pointer px-1 pt-4 pb-1 text-center text-base leading-tight font-medium transition-colors duration-500 ease-out sm:px-6 sm:text-h3",
                selected ? "text-purple" : "text-charcoal/75 hover:text-purple",
              )}
            >
              <span {...edit(tab.source, "tabLabel")}>{tab.source.tabLabel}</span>
            </button>
          );
        })}
      </div>
      <FlowRule at={(active + 0.5) / tabs.length} />

      {tabs.map((tab, i) => (
        <div
          key={i}
          role="tabpanel"
          id={`${baseId}-panel-${i}`}
          aria-labelledby={`${baseId}-tab-${i}`}
          hidden={i !== active}
          tabIndex={0}
          className="pt-8 sm:pt-12"
        >
          {i === active && (
            <motion.div data-reveal="" initial="hidden" animate="visible" variants={fadeUp}>
              {tab.panel}
            </motion.div>
          )}
          {/* Inactive panels keep their text in the page for search and assistive tech. */}
          {i !== active && tab.panel}
        </div>
      ))}
    </div>
  );
}

function WhoIAm({ content }: { content: Resume["whoIAm"] }) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
      <div>
        <h3 className="text-motto text-charcoal" {...edit(content, "title")}>
          {content.title}
        </h3>
        <div className="mt-5 space-y-5 text-charcoal" {...edit(content, "body")}>
          {toParagraphs(content.body).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>
      <FlowList from="side" count={list(content.values).length} className="lg:[--lines:9rem]" listClassName="space-y-10">
        {list(content.values).map((value, i) => (
          <li key={i} className="text-h3">
            <p className="text-purple" {...edit(value, "title")}>
              {value.title}
            </p>
            <p className="mt-1 text-body font-normal text-charcoal" {...edit(value, "body")}>
              {value.body}
            </p>
          </li>
        ))}
      </FlowList>
    </div>
  );
}
