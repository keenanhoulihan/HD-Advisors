"use client";

import { useSite } from "./SiteLive";

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-purple focus:px-4 focus:py-2 focus:text-white"
    >
      {useSite().ui.skip}
    </a>
  );
}
