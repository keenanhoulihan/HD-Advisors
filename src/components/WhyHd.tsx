"use client";

import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { MOMENT } from "@/lib/motion";
import { useSite } from "./SiteLive";

/** The two readings of HD: each initial with what follows it, before and after. */
const WORDS = [
  { initial: "H", name: "ibbs", meaning: "igh" },
  { initial: "D", name: "avis", meaning: "efinition" },
];

/**
 * "Why HD?", acted out: Hibbs Davis becomes High Definition while the H and D
 * hold still. Plays once on entering view; tapping plays it again. Without
 * motion or JavaScript it reads High Definition (`moment` in globals.css).
 */
export function WhyHd({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  const { ui } = useSite();
  const ref = useRef<HTMLDivElement>(null);
  // Waits until it is well up the screen, so it never competes with the superpower drawing above.
  const inView = useInView(ref, { once: true, amount: 0.8, margin: "0px 0px -22% 0px" });
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    if (!inView || played) return;
    const timer = setTimeout(() => setPlayed(true), (MOMENT.hold + MOMENT.read) * 1000);
    return () => clearTimeout(timer);
  }, [inView, played]);

  return (
    <div ref={ref} className="moment" data-played={played || undefined}>
      {label}
      <button
        type="button"
        aria-label={ui.replayName}
        onClick={() => setPlayed(false)}
        className="mt-3 block cursor-pointer text-left text-[min(11vw,4.5rem)] md:text-[min(6.4vw,4.5rem)] leading-tight font-medium tracking-[-0.02em] whitespace-nowrap text-charcoal"
      >
        {WORDS.map((word) => (
          <span key={word.initial} className="mr-[0.25em] inline-block last:mr-0">
            <span className="text-purple">{word.initial}</span>
            <span className="moment-letters moment-before">
              <span>{word.name}</span>
            </span>
            <span className="moment-letters moment-after">
              <span>{word.meaning}</span>
            </span>
          </span>
        ))}
      </button>
      <div className="moment-text mt-3 max-w-xl text-charcoal">{children}</div>
    </div>
  );
}
