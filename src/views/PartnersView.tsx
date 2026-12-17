"use client";

import Image from "next/image";
import type partnersJson from "../../content/pages/partners.json";
import { useSite } from "@/components/SiteLive";
import { CtaBand } from "@/components/CtaBand";
import { FluidCard } from "@/components/FluidCard";
import { PageHeader } from "@/components/PageHeader";
import { RevealGroup, RevealItem } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { cn } from "@/lib/cn";
import { CARD_STAGGER } from "@/lib/motion";
import { toParagraphs } from "@/lib/text";
import type { Localized } from "@/lib/locale";
import { edit, list, liveQueries, useLive } from "@/lib/tina-live";

/*
 * Partner Projects: the collaborations Kate is part of beyond HD Advisors.
 * One card per partner, each linking out to the partner's own site.
 */
export function PartnersView({ data }: { data: Localized<{ partners: typeof partnersJson }> }) {
  const { locale, ui } = useSite();
  const { partners } = useLive(liveQueries.partners, data, locale, "pages/partners");
  const { intro } = partners;
  const projects = list(partners.projects);
  const three = projects.length === 3;

  return (
    <>
      <PageHeader {...intro} source={intro} blendTo="lavender-light" />

      <Section bg="lavender-light" blendTo="lavender-tint">
        <div className="page-wrap">
          <RevealGroup as="ul" stagger={CARD_STAGGER} className={cn("grid gap-12 md:grid-cols-2 md:gap-14", three && "xl:grid-cols-3 xl:gap-10")}>
            {projects.map((project, i) => (
              <RevealItem
                as="li"
                key={i}
                // Two across on tablets: the third card sits centered under them.
                className={cn("flex", three && i === 2 && "md:max-xl:col-span-2 md:max-xl:mx-auto md:max-xl:w-[calc(50%-1.75rem)]")}
              >
                <FluidCard phase={i * 7} className={cn("flex w-full flex-col", three && "xl:p-9")}>
                {/*
                 * The partner's own logo, in its own colors, linking to their site.
                 * Every logo fits one shared box (64px tall on phones, 80px from sm; 15rem
                 * wide, 18.75rem from lg), so a tall, chunky logo fills the height and a
                 * wide, thin wordmark fills the width: they read as the same size. The row
                 * keeps a fixed height so titles line up across the cards.
                 */}
                {project.badge && (
                  <div className="flex h-16 items-center sm:h-20">
                    <a
                      href={project.url || undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                      {...edit(project, "badge")}
                    >
                      <Image
                        src={project.badge}
                        alt={`${project.name} logo`}
                        width={0}
                        height={0}
                        sizes="(min-width: 1024px) 300px, 240px"
                        className="h-auto max-h-16 w-auto max-w-60 sm:max-h-20 lg:max-w-[min(100%,18.75rem)]"
                      />
                      {project.url && <span className="sr-only"> ({ui.newTab})</span>}
                    </a>
                  </div>
                )}
                <h2 className={`${project.badge ? "mt-8" : ""} text-h3 text-charcoal`} {...edit(project, "name")}>
                  {project.name}
                </h2>
                <div className="mt-4 flex-1 space-y-4 text-slate" {...edit(project, "body")}>
                  {toParagraphs(project.body).map((paragraph, j) => (
                    <p key={j}>{paragraph}</p>
                  ))}
                </div>
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline mt-8 self-start font-medium text-purple"
                    {...edit(project, "linkLabel")}
                  >
                    {project.linkLabel || project.name}
                    <span aria-hidden="true">&nbsp;&#8599;</span>
                    <span className="sr-only"> ({ui.newTab})</span>
                  </a>
                )}
                </FluidCard>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
