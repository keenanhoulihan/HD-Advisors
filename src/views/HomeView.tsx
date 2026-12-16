"use client";

import Link from "next/link";
import type approachJson from "../../content/pages/approach.json";
import type homeJson from "../../content/pages/home.json";
import { ButtonLink } from "@/components/ButtonLink";
import { Challenges } from "@/components/Challenges";
import { CtaBand } from "@/components/CtaBand";
import { Disclosure } from "@/components/Disclosure";
import { HomeHero } from "@/components/HomeHero";
import { KateHeadshot } from "@/components/KateHeadshot";
import { LensMap } from "@/components/LensMap";
import { MottoStatement } from "@/components/MottoStatement";
import { RevealGroup, RevealItem } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeader } from "@/components/SectionHeader";
import { ShiftFlip } from "@/components/ShiftFlip";
import { useSite } from "@/components/SiteLive";
import { pageMottos } from "@/content/mottos";
import { toParagraphs } from "@/lib/text";
import { edit, list, liveQueries, useLive } from "@/lib/tina-live";

type HomeData = { home: typeof homeJson; approach: typeof approachJson };

/** `heroLogoArt` is the static hero logo artwork, rendered on the server (HeroLogoArt). */
export function HomeView({ data, heroLogoArt }: { data: HomeData; heroLogoArt: React.ReactNode }) {
  const { home, approach } = useLive(liveQueries.home, data, "pages/home");
  const { site, mottos } = useSite();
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
          <RevealItem className="mt-8" {...edit(home, "heroButton")}>
            <ButtonLink href="/contact">{home.heroButton}</ButtonLink>
          </RevealItem>
        </div>
      </HomeHero>

      {/* Kate first: right after the hero, so the first look is the person behind the work. */}
      <Section bg="lavender-tint" blendTo="stone">
        <RevealGroup className="page-wrap flex flex-col items-start gap-10 md:flex-row md:items-start md:gap-16">
          <RevealItem className="w-full shrink-0 md:w-auto" {...edit(founderIntro, "photo")}>
            <KateHeadshot
              size="portrait"
              src={founderIntro.photo}
              alt={founderIntro.photoAlt}
              position="center 30%"
              className="border-[1.5px] border-purple"
            />
          </RevealItem>
          <div className="max-w-2xl">
            <SectionHeader label={founderIntro.label} title={founderIntro.title} source={founderIntro} />
            <div className="mt-6 space-y-5 text-charcoal" {...edit(founderIntro, "body")}>
              {toParagraphs(founderIntro.body).map((paragraph, i) => (
                <RevealItem as="p" key={i}>
                  {paragraph}
                </RevealItem>
              ))}
            </div>
            <RevealItem className="mt-8 border-t border-lavender">
              {[founderIntro.superpower, founderIntro.hdCallout].map((row, i) => (
                <Disclosure key={i} label={row.label} labelEdit={edit(row, "label")}>
                  <p {...edit(row, "body")}>{row.body}</p>
                </Disclosure>
              ))}
            </RevealItem>
            <RevealItem className="mt-8">
              <Link
                href="/about"
                className="link-underline inline-block font-medium text-purple"
                {...edit(founderIntro, "link")}
              >
                {founderIntro.link} <span aria-hidden="true">&rarr;</span>
              </Link>
            </RevealItem>
          </div>
        </RevealGroup>
      </Section>

      <Section bg="stone" blendTo="fluid">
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
            <Link href="/approach" className="link-underline font-medium text-purple" {...edit(lensesTeaser, "link")}>
              {lensesTeaser.link} <span aria-hidden="true">&rarr;</span>
            </Link>
          </RevealItem>
        </RevealGroup>
        <div className="mt-6">
          <LensMap
            lenses={list(approach.lenses)}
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
