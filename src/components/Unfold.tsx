import { cn } from "@/lib/cn";

/** Opens and closes smoothly at any height (`.unfold` in globals.css). Closed, its text stays in the page for search but is skipped by the keyboard and screen readers. */
export function Unfold({ open, id, children }: { open: boolean; id: string; children: React.ReactNode }) {
  return (
    <div id={id} data-open={open || undefined} className="unfold">
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/** A thin plus that turns into a close mark. */
export function UnfoldMark({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={cn("size-5 shrink-0 text-purple transition-transform duration-600 ease-out motion-reduce:transition-none", open && "rotate-135", className)}
    >
      <path d="M10 2V18M2 10H18" />
    </svg>
  );
}
