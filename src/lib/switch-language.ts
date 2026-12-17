import { LANGUAGE_KEY, localeOf } from "./locale";

/** Set while a switch waits for the page to show the new language. */
let committed: (() => void) | null = null;

/** Called by <SiteLive> once the new language is on the page. */
export function languageCommitted() {
  committed?.();
  committed = null;
}

/** The first piece of the page below the header, to keep in place while text around it gets longer or shorter. */
function findAnchor() {
  if (window.scrollY < 40) return null;
  const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
  return [...document.querySelectorAll("main :is(h1, h2, h3, p, li, img), footer")].find((element) => {
    const box = element.getBoundingClientRect();
    return box.height > 0 && box.top >= header && box.top < window.innerHeight;
  });
}

/**
 * Takes the page to the other language in place. Only the address changes, so
 * nothing reloads: the same components stay mounted, open sections stay open,
 * and the background and lines keep moving while the words melt across
 * (::view-transition in globals.css). Browsers without view transitions, and
 * reduced motion, simply swap.
 */
export function switchLanguage(href: string) {
  try {
    localStorage.setItem(LANGUAGE_KEY, localeOf(href));
  } catch {
    // Private browsing: the choice just isn't remembered.
  }
  const swap = async () => {
    const anchor = findAnchor();
    const before = anchor?.getBoundingClientRect().top ?? 0;
    const done = new Promise<void>((resolve) => {
      committed = resolve;
      setTimeout(resolve, 1500);
    });
    window.history.pushState(null, "", href);
    await done;
    if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" });
  };
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) void swap();
  else document.startViewTransition(swap).ready.catch(() => {});
}
