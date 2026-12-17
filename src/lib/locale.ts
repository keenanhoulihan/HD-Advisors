/*
 * Two languages, one set of pages (CLAUDE.md "Spanish version"). The address
 * decides: /about is English, /es/about is Spanish. No cookies, no detection.
 */
export type Locale = "en" | "es";

/** The same content in both languages. Every page gets both, so switching needs no loading. */
export type Localized<T> = Record<Locale, T>;

export const localeOf = (pathname: string): Locale => (pathname === "/es" || pathname.startsWith("/es/") ? "es" : "en");

/** A page's address without its language: /es/about and /about are both /about. */
export const basePath = (pathname: string) => (localeOf(pathname) === "es" ? pathname.slice(3) || "/" : pathname);

/** A page's address in a language: ("/about", "es") is /es/about. Takes base paths only. */
export const localPath = (path: string, locale: Locale) => (locale === "es" ? (path === "/" ? "/es" : `/es${path}`) : path);

/** Where the visitor's choice is remembered. Read by the inline script in the layout. */
export const LANGUAGE_KEY = "hd-language";

/**
 * Pairs a content file with its Spanish twin for a page:
 * bilingual("about", aboutEn, aboutEs). The Spanish files leave out what both
 * languages share (photos, contact details), so they are typed as the English.
 */
export const bilingual = <K extends string, T>(key: K, en: T, es: unknown) =>
  ({ en: { [key]: en }, es: { [key]: es } }) as Localized<Record<K, T>>;
