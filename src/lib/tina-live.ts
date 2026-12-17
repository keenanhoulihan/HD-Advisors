"use client";

import { useMemo } from "react";
import { tinaField, useTina } from "tinacms/dist/react";
import * as fragments from "../../tina/__generated__/types";
import type { Locale, Localized } from "./locale";

/*
 * Visual editing for Kate (CLAUDE.md "Content editing"). Pages render from the
 * JSON in content/ at build time. Inside the Tina editor, useTina swaps in her
 * unsaved edits as she types; everywhere else it returns the JSON unchanged,
 * so visitors never depend on Tina. Each top-level key of a view's data is a
 * document in its query (home, site, ...), which is how Tina maps clicks on
 * the page back to fields.
 */

const DOC = "... on Document { id _sys { filename basename hasReferences breadcrumbs path relativePath extension } }";

type Page = "About" | "Approach" | "Contact" | "EndorsementsPage" | "Home" | "Mottos" | "Offerings" | "Partners" | "Site";

/**
 * A view's query in each language. Spanish documents live in their own
 * collections, named like the English ones plus "Es" (tina/config.ts).
 */
const query = (name: string, pages: [collection: Page, file: string][]): Localized<string> => {
  const build = (suffix: "" | "Es") => {
    const docs = pages.map(([page, file]) => {
      const collection = `${page[0].toLowerCase()}${page.slice(1)}${suffix}`;
      return `${collection}(relativePath: "${file}.json") { ${DOC} ...${page}${suffix}Parts }`;
    });
    return `query ${name}${suffix} { ${docs.join(" ")} } ${pages.map(([page]) => fragments[`${page}${suffix}PartsFragmentDoc`]).join(" ")}`;
  };
  return { en: build(""), es: build("Es") };
};

export const liveQueries = {
  site: query("siteLive", [["Site", "site"], ["Mottos", "mottos"]]),
  home: query("homeLive", [["Home", "home"], ["Approach", "approach"]]),
  about: query("aboutLive", [["About", "about"]]),
  approach: query("approachLive", [["Approach", "approach"]]),
  contact: query("contactLive", [["Contact", "contact"]]),
  offerings: query("offeringsLive", [["Offerings", "offerings"]]),
  partners: query("partnersLive", [["Partners", "partners"]]),
  endorsements: query("endorsementsLive", [["EndorsementsPage", "endorsements"]]),
};

/** Renames a document's keys to and from its Spanish collection: about, aboutEs. */
const withSuffix = (data: object) => Object.fromEntries(Object.entries(data).map(([key, value]) => [`${key}Es`, value]));
const withoutSuffix = (data: object) => Object.fromEntries(Object.entries(data).map(([key, value]) => [key.replace(/Es$/, ""), value]));

/**
 * Live data for a view in the current language. `form` is the content file
 * whose fields the sidebar opens on (the page itself, not Site Settings, which
 * every page also loads).
 */
export function useLive<T extends object>(queries: Localized<string>, data: Localized<T>, locale: Locale, form?: string): T {
  // Stable while the language stays the same: useTina starts over whenever its data changes identity.
  const source = useMemo<object>(() => (locale === "es" ? withSuffix(data.es) : data.en), [data, locale]);
  const live: object = useTina({
    query: queries[locale],
    variables: {},
    data: source,
    ...(form ? { experimental___selectFormByFormId: () => `content/${locale === "es" ? "es/" : ""}${form}.json` } : {}),
  }).data;
  return useMemo(() => {
    // Right after a switch useTina still holds the other language for one render.
    const current = Object.keys(source).every((key) => key in live) ? live : source;
    return (locale === "es" ? withoutSuffix(current) : current) as T;
  }, [live, source, locale]);
}

/**
 * Click-to-edit: spread on the element that shows a field, e.g.
 * `<h2 {...edit(intro, "title")}>`. For a string in a list, pass its index.
 */
// tinaField's own types only accept keys it knows about; our content types come from the JSON.
const fieldId = tinaField as (object: object, property?: string, index?: number) => string;

export const edit = (object: object | null | undefined, field?: string, index?: number) => {
  const id = object ? fieldId(object, field, index) : "";
  return id ? { "data-tina-field": id } : {};
};

/** Lists Kate is editing can briefly hold empty items; never crash on them. */
export const list = <T>(items: T[] | null | undefined): T[] => items ?? [];
