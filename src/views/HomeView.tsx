"use client";

import Link from "next/link";
import type approachJson from "../../content/pages/approach.json";
import type homeJson from "../../content/pages/home.json";
import { useSite } from "@/components/SiteLive";
import { Challenges } from "@/components/Challenges";
import { CtaBand } from "@/components/CtaBand";
import { HomeHero } from "@/components/HomeHero";
import { KateHeadshot } from "@/components/KateHeadshot";
import { lensIllustrations } from "@/components/LensIllustrations";
import { MottoStatement } from "@/components/MottoStatement";
import { ReachOut } from "@/components/ReachOut";
import { RevealGroup, RevealItem } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeader } from "@/components/SectionHeader";
import { RouteMap } from "@/components/RouteMap";
import { ShiftFlip } from "@/components/ShiftFlip";
import { Superpower } from "@/components/Superpower";
import { WhyHd } from "@/components/WhyHd";
import { pageMottos } from "@/content/mottos";
import { toParagraphs } from "@/lib/text";
import type { Localized } from "@/lib/locale";
import { edit, list, liveQueries, useLive } from "@/lib/tina-live";

type HomeData = Localized<{ home: typeof homeJson; approach: typeof approachJson }>;

/** `heroLogoArt` is the static hero logo artwork, rendered on the server (HeroLogoArt). */
export function HomeView({ data, heroLogoArt }: { data: HomeData; heroLogoArt: React.ReactNode }) {
  const { site, mottos, locale, ui, href } = useSite();
  const { home, approach } = useLive(liveQueries.home, data, locale, "pages/home");
  const { founderIntro, challengesIntro, shift, lensesTeaser } = home;

  return (
    <>
      <HomeHero blendTo="lavender-tint" logoArt={heroLogoArt}>
        <div className="page-wrap text-center">
          <RevealItem as="h1" className="mx-auto max-w-6xl text-display text-charcoal" {...edit(mottos, "primary")}>
            {mottos.primary}
          </RevealItem>
          <RevealItem as="p" className="mx-auto mt-6 max-w-2xl text-balance text-charcoal" {...edit(site, "positioning")}>
            {site.positioning}
          </RevealItem>
        </div>
        {/* Full width, so the lines run in from both edges. */}
        <RevealItem className="mt-2" {...edit(home, "heroButton")}>
          <ReachOut href={href("/contact")} compact>
            {home.heroButton}
          </ReachOut>
        </RevealItem>
      </HomeHero>

      {/* Kate first: right after the hero, so the first look is the person behind the work. */}
      <Section bg="lavender-tint" blendTo="stone">
        <RevealGroup className="page-wrap flex flex-col items-start gap-10 md:flex-row md:items-start md:gap-16">
          <RevealItem className="w-full shrink-0 md:sticky md:top-32 md:w-auto" {...edit(founderIntro, "photo")}>
            <KateHeadshot
              size="portrait"
              src={founderIntro.photo ?? data.en.home.founderIntro.photo}
              alt={founderIntro.photoAlt}
              position="center 30%"
              className="border-[1.5px] border-purple"
            />
          </RevealItem>
          <div className="w-full min-w-0 md:flex-1">
            <SectionHeader label={founderIntro.label} title={founderIntro.title} source={founderIntro} />
            <div className="mt-6 max-w-2xl space-y-5 text-charcoal" {...edit(founderIntro, "body")}>
              {toParagraphs(founderIntro.body).map((paragraph, i) => (
                <RevealItem as="p" key={i}>
                  {paragraph}
                </RevealItem>
              ))}
            </div>
            <RevealItem className="mt-14 sm:mt-16">
              <Superpower
                facets={list(approach.lenses).map((lens) => lens.name)}
                label={
                  <p className="eyebrow text-purple" {...edit(founderIntro.superpower, "label")}>
                    {founderIntro.superpower.label}
                  </p>
                }
              >
                <p {...edit(founderIntro.superpower, "body")}>{founderIntro.superpower.body}</p>
              </Superpower>
            </RevealItem>
            <RevealItem className="mt-16 sm:mt-20">
              <WhyHd
                label={
                  <p className="eyebrow text-purple" {...edit(founderIntro.hdCallout, "label")}>
                    {founderIntro.hdCallout.label}
                  </p>
                }
              >
                <p {...edit(founderIntro.hdCallout, "body")}>{founderIntro.hdCallout.body}</p>
              </WhyHd>
            </RevealItem>
            <RevealItem className="mt-10">
              <Link
                href={href("/about")}
                className="link-underline inline-block font-medium text-purple"
                {...edit(founderIntro, "link")}
              >
                {founderIntro.link} <span aria-hidden="true">&rarr;</span>
              </Link>
            </RevealItem>
          </div>
        </RevealGroup>
      </Section>

      <Section bg="stone" blendTo="fluid" className="overflow-x-clip">
        <div className="page-wrap">
          <Challenges
            items={home.challenges}
            label={challengesIntro.label}
            header={<SectionHeader {...challengesIntro} source={challengesIntro} />}
          />
        </div>
      </Section>

      <MottoStatement motto={pageMottos.home[0]} bg="fluid" blendTo="stone" />

      <ShiftFlip
        shift={shift}
        bg="stone"
        blendTo="lavender-tint"
        header={<SectionHeader label={mottos.shift} title={shift.title} source={shift} labelEdit={edit(mottos, "shift")} />}
      />

      <Section bg="lavender-tint" blendTo="fluid" padding="pt-16 pb-20 sm:pt-20 sm:pb-28">
        <RevealGroup className="page-wrap flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            label={mottos.lenses}
            title={lensesTeaser.title}
            intro={lensesTeaser.hint}
            source={lensesTeaser}
            fields={{ intro: "hint" }}
            labelEdit={edit(mottos, "lenses")}
          />
          <RevealItem className="shrink-0">
            <Link href={href("/approach")} className="link-underline font-medium text-purple" {...edit(lensesTeaser, "link")}>
              {lensesTeaser.link} <span aria-hidden="true">&rarr;</span>
            </Link>
          </RevealItem>
        </RevealGroup>
        <div className="mt-6">
          <RouteMap
            stops={list(approach.lenses).map((lens, i) => {
              const Illustration = lensIllustrations[i % lensIllustrations.length];
              return {
                name: lens.name,
                card: (
                  <>
                    <Illustration className="mb-6 h-24 w-auto max-sm:hidden" />
                    <p className="eyebrow text-purple">{ui.lens} {String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-2 text-h3 text-charcoal sm:mt-3 sm:text-motto" {...edit(lens, "name")}>
                      {lens.name}
                    </h3>
                    <p className="mt-2 text-base text-charcoal sm:mt-4 sm:text-body" {...edit(lens, "detail")}>
                      {lens.detail}
                    </p>
                  </>
                ),
              };
            })}
            label={mottos.lenses}
            resetLabel={lensesTeaser.resetLabel}
            resetEdit={edit(lensesTeaser, "resetLabel")}
          />
        </div>
      </Section>

      <MottoStatement motto={pageMottos.home[1]} bg="fluid" blendTo="lavender-tint" />

      <CtaBand />
    </>
  );
}
