"use client";

import { cn } from "@/lib/cn";

/**
 * Dots on one thin line, with a ring that glides to the chosen one. Used for
 * "What we hear" and the lens map. Each dot is a real button. Labels show from
 * sm up; on phones the panel itself carries the title.
 */
export function DotTrack({
  labels,
  active,
  onSelect,
  label,
  className,
}: {
  labels: string[];
  /** Index of the chosen dot, or null when none is. */
  active: number | null;
  onSelect: (index: number) => void;
  /** What the group of dots is, for screen readers. */
  label: string;
  className?: string;
}) {
  const count = Math.max(1, labels.length);
  const edge = 50 / count;
  const at = active ?? 0;
  return (
    <div role="group" aria-label={label} className={cn("relative", className)}>
      <div aria-hidden="true" className="absolute top-[22px] h-px bg-lavender" style={{ left: `${edge}%`, right: `${edge}%` }}>
        <div
          className="h-full origin-left bg-purple transition-transform duration-(--glide) ease-(--ease-glide) motion-reduce:transition-none"
          style={{ transform: `scaleX(${count > 1 ? at / (count - 1) : 0})` }}
        />
      </div>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-[22.5px] size-6 -translate-1/2 rounded-full border border-purple transition-[left,opacity,scale] duration-(--glide) ease-(--ease-glide) motion-reduce:transition-none",
          active === null && "scale-50 opacity-0",
        )}
        style={{ left: `${edge + (100 / count) * at}%` }}
      />
      <div className="relative grid" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
        {labels.map((text, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={active === i}
            onClick={() => onSelect(i)}
            className="group flex cursor-pointer flex-col items-center px-2"
          >
            <span className="flex size-11 items-center justify-center">
              <span
                className={cn(
                  "size-2 rounded-full transition-[background-color,scale] duration-500 ease-out group-hover:scale-150 group-hover:bg-purple",
                  active !== null && i <= active ? "bg-purple" : "bg-lavender",
                )}
              />
            </span>
            <span
              className={cn(
                "text-center text-base leading-snug transition-colors duration-500 max-sm:sr-only",
                active === i ? "text-purple" : "text-charcoal/75 group-hover:text-purple",
              )}
            >
              {text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
