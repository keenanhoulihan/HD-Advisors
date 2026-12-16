"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";

/** A hairline row that opens to more text. The plus turns into a minus; height and text ease together. */
export function Disclosure({
  label,
  labelEdit,
  children,
}: {
  label: string;
  labelEdit?: { "data-tina-field"?: string };
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-lavender">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="group flex w-full cursor-pointer items-center justify-between gap-6 py-4 text-left font-medium text-purple"
      >
        <span {...labelEdit}>{label}</span>
        <span aria-hidden="true" className="relative size-4 shrink-0 transition-[scale] duration-300 group-hover:scale-125">
          <span className="absolute top-1/2 left-0 h-px w-full bg-purple" />
          <span className={cn("absolute top-1/2 left-0 h-px w-full bg-purple transition-[rotate] duration-500 ease-out", !open && "rotate-90")} />
        </span>
      </button>
      <div
        id={id}
        className={cn(
          "grid transition-[grid-template-rows,opacity,visibility] duration-500 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-5 text-charcoal">{children}</div>
        </div>
      </div>
    </div>
  );
}
