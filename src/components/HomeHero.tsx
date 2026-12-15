"use client";

import { motion, type Variants } from "framer-motion";
import { HERO_LOGO } from "@/lib/hero-logo";
import { HERO, STAGGER } from "@/lib/motion";
import { HeroLogo } from "./HeroLogo";
import { sectionBackground, type SectionBg } from "./Section";

/** The headline, sentence, and CTA wait until the lines have resolved. */
const heroText: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: HERO.textDelay, staggerChildren: STAGGER } },
};

/**
 * Home hero (CLAUDE.md "Home hero"). The full logo, centered on the HD, with
 * its right-hand lines converging on load (HeroLogo). `logoArt` is the static
 * logo artwork rendered on the server (HeroLogoArt). Children should be
 * RevealItems; this component orchestrates their timing. Plays once per page
 * load; under prefers-reduced-motion everything shows finished at once.
 */
export function HomeHero({
  blendTo,
  logoArt,
  children,
}: {
  blendTo: SectionBg;
  logoArt: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      className="w-full overflow-x-clip pt-4 pb-20 sm:pt-2 sm:pb-28"
      style={sectionBackground("fluid", blendTo)}
    >
      {/*
        The logo box (--hero-logo-width) is centered on the screen and wider than it on phones. The drawing is
        HERO_LOGO.bleed boxes wide around it, so the lines run off both edges; the band clips them.
      */}
      <div
        className="relative left-1/2 -translate-x-1/2 text-purple"
        style={{
          width: "var(--hero-logo-width)",
          aspectRatio: `${HERO_LOGO.box.width} / ${HERO_LOGO.box.height}`,
        }}
      >
        <HeroLogo
          art={logoArt}
          className="absolute top-0 block h-full max-w-none"
          style={{ left: `${(-(HERO_LOGO.bleed - 1) / 2) * 100}%`, width: `${HERO_LOGO.bleed * 100}%` }}
        />
      </div>
      <motion.div initial="hidden" animate="visible" variants={heroText} className="mt-6 sm:mt-4">
        {children}
      </motion.div>
    </section>
  );
}
