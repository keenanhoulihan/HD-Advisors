import { HeaderLogo } from "./HeaderLogo";
import { HeaderShell } from "./HeaderShell";
import { LanguageSwitch } from "./LanguageSwitch";
import { NavLinks } from "./NavLinks";

export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="page-wrap flex h-16 items-center justify-between sm:h-20">
        <div className="origin-left transition-transform duration-300 ease-out group-data-[scrolled=true]:scale-90 motion-reduce:transition-none">
          <HeaderLogo />
        </div>
        {/* The language switch is always in reach: last in the row on wide screens, beside Menu on small ones. */}
        <div className="flex items-center gap-5 xl:gap-8">
          <NavLinks />
          <div className="max-xl:order-first">
            <LanguageSwitch />
          </div>
        </div>
      </div>
    </HeaderShell>
  );
}
