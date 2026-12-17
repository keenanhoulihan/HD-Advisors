"use client";

import Link from "next/link";
import { HorizontalLogo } from "./HorizontalLogo";
import { Monogram } from "./Monogram";
import { useSite } from "./SiteLive";

/**
 * Header logo (CLAUDE.md "Header" and "Logo usage"). Static and clean: the
 * horizontal logo from md up, just the HD mark below md where the Menu button
 * sits beside it. Both are inline SVG in currentColor (purple), so they stay
 * crisp on retina screens. No motion here.
 */
export function HeaderLogo() {
  const { site, ui, href } = useSite();
  return (
    <Link href={href("/")} aria-label={`${site.name}, ${ui.homeLink}`} className="-m-2 flex items-center p-2 text-purple">
      <Monogram className="block h-6 w-auto sm:h-7 md:hidden" />
      <HorizontalLogo className="hidden h-7 w-auto md:block lg:h-10" />
    </Link>
  );
}
