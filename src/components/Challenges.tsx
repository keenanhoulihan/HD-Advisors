"use client";

import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type homeJson from "../../content/pages/home.json";
import { cn } from "@/lib/cn";
import { MORPH } from "@/lib/motion";
import { edit, list } from "@/lib/tina-live";
import { DotTrack } from "./DotTrack";
import { LineMorph } from "./LineMorph";
import { RevealGroup, RevealItem } from "./Reveal";

/**
 * "What we hear": four dots on a line, one challenge at a time, with a line
 * drawing that reshapes to match. Moves on by itself while on screen until the
 * visitor hovers, focuses, or picks a dot. Never by itself under reduced motion.
 */
export function Challenges({ items, label, header }: { items: typeof homeJson.challenges; label: string; header: React.ReactNode }) {
  const challenges = list(items);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [taken, setTaken] = useState(false);
  const count = challenges.length;

  useEffect(() => {
    if (!inView || held || taken || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((i) => (i + 1) % count), MORPH.hold * 1000);
    return () => clearTimeout(timer);
  }, [active, inView, held, taken, count]);

  return (
    <div
      ref={ref}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <RevealGroup className="grid gap-x-16 gap-y-10 md:grid-cols-[6fr_5fr]">
        {header}
        <RevealItem className="self-center md:col-start-2 md:row-span-2 md:row-start-1">
          <LineMorph shape={active} className="mx-auto w-full max-w-sm md:max-w-none" />
        </RevealItem>
        <RevealItem>
          {/* Panels share one cell, so the height never jumps. */}
          <div className="grid" aria-live={taken ? "polite" : "off"}>
            {challenges.map((item, i) => (
              <div
                key={i}
                aria-hidden={i !== active}
                className={cn(
                  "col-start-1 row-start-1 transition-[opacity,translate,visibility] ease-out motion-reduce:transition-none",
                  i === active ? "opacity-100 delay-300 duration-700" : cn("invisible opacity-0 duration-300", i < active ? "-translate-x-6" : "translate-x-6"),
                )}
              >
                <p className="eyebrow text-purple">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-h3 text-charcoal" {...edit(item, "title")}>
                  {item.title}
                </h3>
                <p className="mt-3 max-w-md text-slate" {...edit(item, "body")}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </RevealItem>
        <RevealItem className="md:col-span-2">
          <DotTrack
            label={label}
            labels={challenges.map((item) => item.title)}
            active={active}
            onSelect={(i) => {
              setActive(i);
              setTaken(true);
            }}
          />
        </RevealItem>
      </RevealGroup>
    </div>
  );
}
