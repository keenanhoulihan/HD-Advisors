import type { Metadata } from "next";
import site from "../../content/settings/site.json";
import siteEs from "../../content/es/settings/site.json";
import mottos from "../../content/settings/mottos.json";
import mottosEs from "../../content/es/settings/mottos.json";
import offerings from "../../content/pages/offerings.json";
import offeringsEs from "../../content/es/pages/offerings.json";
import partners from "../../content/pages/partners.json";
import partnersEs from "../../content/es/pages/partners.json";
import endorsements from "../../content/pages/endorsements.json";
import endorsementsEs from "../../content/es/pages/endorsements.json";
import { localPath, type Locale, type Localized } from "@/lib/locale";

/* Titles and descriptions for search engines and browser tabs, in both languages. */

type Entry = { title: string; description: string };

const offeringTitles = (data: { offerings: { title: string; availableNow: boolean }[] }) =>
  data.offerings
    .filter((offering) => offering.availableNow)
    .map((offering) => offering.title)
    .join("; ");

const pages: Record<string, Localized<Entry>> = {
  "/": {
    en: { title: `${site.name} | ${mottos.primary}`, description: site.description },
    es: { title: `${siteEs.name} | ${mottosEs.primary}`, description: siteEs.description },
  },
  "/about": {
    en: {
      title: "About Kate",
      description:
        "Kate Hibbs Davis, Founder & Principal. More than 15 years of organizational growth, philanthropic strategy, and external relations, from grassroots organizing to the Smithsonian Tropical Research Institute, Fulbright Colombia, and the Griffin Museum of Science and Industry.",
    },
    es: {
      title: "Sobre Kate",
      description:
        "Kate Hibbs Davis, fundadora y directora. Más de 15 años de crecimiento organizacional, estrategia filantrópica y relaciones externas, de la organización comunitaria al Instituto Smithsonian de Investigaciones Tropicales, Fulbright Colombia y el Griffin Museum of Science and Industry.",
    },
  },
  "/approach": {
    en: {
      title: "Approach",
      description:
        "Four Lenses, One Roadmap: programs, revenue, administration, and external affairs, brought together in one phased plan for sustainable growth.",
    },
    es: {
      title: "Enfoque",
      description:
        "Cuatro lentes, una hoja de ruta: programas, ingresos, administración y relaciones externas, reunidos en un solo plan por fases para un crecimiento sostenible.",
    },
  },
  "/offerings": {
    en: {
      title: `${offerings.intro.title}, ${offerings.intro.season}`,
      description: `Consulting offerings from Kate Hibbs Davis: ${offeringTitles(offerings)}.`,
    },
    es: {
      title: `${offeringsEs.intro.title}, ${offeringsEs.intro.season}`,
      description: `Servicios de consultoría de Kate Hibbs Davis: ${offeringTitles(offeringsEs)}.`,
    },
  },
  "/partner-projects": {
    en: { title: partners.intro.label, description: partners.intro.intro },
    es: { title: partnersEs.intro.label, description: partnersEs.intro.intro },
  },
  "/endorsements": {
    en: { title: endorsements.intro.label, description: endorsements.intro.intro },
    es: { title: endorsementsEs.intro.label, description: endorsementsEs.intro.intro },
  },
  "/contact": {
    en: {
      title: "Contact",
      description: "Start a conversation with High Definition Advisors about clarity for your organization's growth.",
    },
    es: {
      title: "Contacto",
      description: "Converse con High Definition Advisors sobre cómo dar claridad al crecimiento de su organización.",
    },
  },
};

const fullTitle = (path: string, title: string) => (path === "/" ? title : `${title} | ${site.name}`);

/** Browser tab titles, for switching language without loading a page. */
export const tabTitles = Object.fromEntries(
  Object.entries(pages).map(([path, page]) => [path, { en: fullTitle(path, page.en.title), es: fullTitle(path, page.es.title) }]),
) as Record<string, Localized<string>>;

/** Metadata for one page in one language, each version pointing search engines to the other. */
export function pageMetadata(path: string, locale: Locale): Metadata {
  const { title, description } = pages[path][locale];
  const url = localPath(path, locale);
  return {
    title: { absolute: fullTitle(path, title) },
    description,
    alternates: { canonical: url, languages: { en: path, es: localPath(path, "es"), "x-default": path } },
    openGraph: { title: fullTitle(path, title), description, url, siteName: site.name, type: "website", locale: locale === "es" ? "es_419" : "en_US" },
  };
}
