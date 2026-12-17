"use client";

import { usePathname } from "next/navigation";
import { basePath, localPath, type Locale } from "@/lib/locale";
import { cn } from "@/lib/cn";
import { switchLanguage } from "@/lib/switch-language";
import { useSite } from "./SiteLive";

const NAMES: { locale: Locale; name: string; short: string }[] = [
  { locale: "en", name: "English", short: "EN" },
  { locale: "es", name: "Español", short: "ES" },
];

/**
 * English | Español. One tap anywhere on it takes the page to the other
 * language in place. It is a real link to the other address, so it also works
 * without JavaScript, in a new tab, and for search engines.
 */
export function LanguageSwitch() {
  const { locale } = useSite();
  const pathname = usePathname();
  const other = locale === "en" ? "es" : "en";
  const href = localPath(basePath(pathname), other);
  return (
    <a
      href={href}
      hrefLang={other}
      lang={other}
      aria-label={other === "es" ? "Ver este sitio en español" : "View this site in English"}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
        event.preventDefault();
        switchLanguage(href);
      }}
      className="group flex items-center gap-2 py-2.5 text-base font-medium whitespace-nowrap"
    >
      {NAMES.map(({ locale: language, name, short }, i) => (
        <span key={language} className="contents">
          {i > 0 && <span className="h-4 w-px bg-purple/35" />}
          <span className={cn("transition-colors duration-300", language === locale ? "text-purple" : "text-charcoal/75 group-hover:text-purple")}>
            <span className="md:hidden">{short}</span>
            <span className="max-md:hidden">{name}</span>
          </span>
        </span>
      ))}
    </a>
  );
}
