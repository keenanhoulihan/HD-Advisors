import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/*
 * Section backgrounds are light veils over the moving purple (CLAUDE.md "Fluid
 * background"). "fluid" is fully open. Alternate them down each page and never
 * put two identical backgrounds back to back. Neighbors melt together with a
 * soft vertical blend (CLAUDE.md "Section blends").
 */
export type SectionBg = "fluid" | "lavender-tint" | "lavender-light" | "stone" | "aqua-light";

/** Height of the blend at the bottom of a section, capped for short bands. --blend matches the bottom padding, so text never sits on it. */
const BLEND = "min(var(--blend), 45%)";

/**
 * The bottom of a section fades from its own veil into the next section's, so
 * the next section starts on its own veil and there are no seams. Image only,
 * never a background color too: two translucent layers would stack.
 */
export function sectionBackground(bg: SectionBg, blendTo: SectionBg = bg): CSSProperties {
  return {
    backgroundImage: `linear-gradient(to bottom, var(--veil-${bg}) calc(100% - ${BLEND}), var(--veil-${blendTo}) 100%)`,
  };
}

type SectionProps = {
  bg: SectionBg;
  /** The next section's background. Omit only when the next band matches. */
  blendTo?: SectionBg;
  children: React.ReactNode;
  className?: string;
  /** Override the default vertical padding. */
  padding?: string;
};

export function Section({ bg, blendTo, children, className, padding = "py-20 sm:py-28" }: SectionProps) {
  return (
    <section className={cn(padding, className)} style={sectionBackground(bg, blendTo)}>
      {children}
    </section>
  );
}
