import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { FluidBackground } from "@/components/FluidBackground";
import { HorizontalLogo } from "@/components/HorizontalLogo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteLive } from "@/components/SiteLive";
import { SkipLink } from "@/components/SkipLink";
import { site } from "@/content/site";
import { LANGUAGE_KEY, type Localized } from "@/lib/locale";
import mottosEs from "../../content/es/settings/mottos.json";
import siteEs from "../../content/es/settings/site.json";
import mottosJson from "../../content/settings/mottos.json";
import siteJson from "../../content/settings/site.json";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** Both languages on every page, so switching is instant. The Spanish file leaves out what both share. */
const siteData = {
  en: { site: siteJson, mottos: mottosJson },
  es: { site: siteEs, mottos: mottosEs },
} as unknown as Localized<{ site: typeof siteJson; mottos: typeof mottosJson }>;

/**
 * Runs before first paint. "js" lets the hero logo start in its unresolved state without a flash. The rest is
 * language: mark Spanish pages as Spanish, and take someone who chose Spanish before straight to /es when they
 * come back to the home page (never from within the site, and never inside Kate's editor).
 */
const headScript = `(function(d,l){d.classList.add("js");if(/^\\/es(\\/|$)/.test(l.pathname))d.lang="es";else if(l.pathname==="/"&&self===top&&document.referrer.indexOf(l.origin)!==0){try{if(localStorage.getItem("${LANGUAGE_KEY}")==="es")l.replace("/es"+l.search+l.hash)}catch(e){}}})(document.documentElement,location)`;

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    siteName: site.name,
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning covers the class and language the inline script sets.
    <html lang="en" className={`${poppins.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <FluidBackground />
        <SiteLive data={siteData}>
          <SkipLink />
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter logo={<HorizontalLogo className="h-10 w-auto max-w-full sm:h-12" />} />
        </SiteLive>
      </body>
    </html>
  );
}
