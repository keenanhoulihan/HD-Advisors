"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useLayoutEffect, useEffect, useMemo, useRef } from "react";
import type mottosJson from "../../content/settings/mottos.json";
import type siteJson from "../../content/settings/site.json";
import { tabTitles } from "@/content/meta";
import { ui } from "@/content/ui";
import { basePath, localeOf, localPath, type Locale, type Localized } from "@/lib/locale";
import { languageCommitted } from "@/lib/switch-language";
import { liveQueries, useLive } from "@/lib/tina-live";

type SiteContent = { site: typeof siteJson; mottos: typeof mottosJson };

export type SiteData = SiteContent & {
  locale: Locale;
  /** Fixed interface words in the current language (src/content/ui.ts). */
  ui: (typeof ui)["en"];
  /** Turns a page's base address ("/about") into the current language's ("/es/about"). */
  href: (path: string) => string;
};

const SiteContext = createContext<SiteData | null>(null);

// Before paint in the browser; nothing to do on the server.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The language, plus Site Settings and Mottos for everything outside a page's
 * own content: the header, footer, hero sentence, mottos, and closing CTA. One
 * live query in the layout, so Kate's edits there update on every page while
 * she types. The address sets the language (src/lib/locale.ts).
 */
export function SiteLive({ data, children }: { data: Localized<SiteContent>; children: React.ReactNode }) {
  const pathname = usePathname();
  const locale = localeOf(pathname);
  const live = useLive(liveQueries.site, data, locale);

  const value = useMemo<SiteData>(
    () => ({
      ...live,
      // Contact details and the Endorsements switch are set once, in English, for both languages.
      site: locale === "es" ? { ...live.site, contact: data.en.site.contact, showEndorsements: data.en.site.showEndorsements } : live.site,
      locale,
      ui: ui[locale],
      href: (path) => localPath(path, locale),
    }),
    [live, locale, data],
  );

  const shown = useRef(locale);
  useBeforePaint(() => {
    document.documentElement.lang = locale;
    if (shown.current === locale) return;
    shown.current = locale;
    const title = tabTitles[basePath(pathname)]?.[locale];
    if (title) document.title = title;
    languageCommitted();
  }, [locale, pathname]);

  return (
    <SiteContext value={value}>
      {/* Says the language in the page itself, before any script runs. Adds no box. */}
      <div lang={locale} className="contents">
        {children}
      </div>
    </SiteContext>
  );
}

export function useSite(): SiteData {
  const value = useContext(SiteContext);
  if (!value) throw new Error("useSite must be used inside <SiteLive>");
  return value;
}

const PAGES = [
  { field: "about", href: "/about" },
  { field: "approach", href: "/approach" },
  { field: "offerings", href: "/offerings" },
  { field: "partners", href: "/partner-projects" },
  { field: "endorsements", href: "/endorsements" },
  { field: "contact", href: "/contact" },
] as const;

/** Header and footer links in the current language. Endorsements stays out until Kate turns it on. */
export function navItems({ site, href }: SiteData) {
  return PAGES.filter((page) => page.field !== "endorsements" || site.showEndorsements).map((page) => ({
    href: href(page.href),
    label: site.nav[page.field],
    field: page.field,
  }));
}
