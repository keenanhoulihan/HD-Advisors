"use client";

import { useCallback, useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { AMBIENT } from "@/lib/motion";
import { buildStackPoints, partialParams, toPath } from "@/lib/resolution-geometry";

/** Keeps a full-width divider's ripple flowing slowly while it is on screen. */
export function LiveStack({ resolve, children }: { resolve: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useCallback(
    (seconds: number, element: Element) => {
      const lines = buildStackPoints(partialParams(resolve, false), seconds * AMBIENT.ripple * 2);
      element.querySelectorAll("path").forEach((path, i) => path.setAttribute("d", toPath(lines[i])));
    },
    [resolve],
  );
  useAmbient(ref, frame);
  return <div ref={ref}>{children}</div>;
}
