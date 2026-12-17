"use client";

import type approachJson from "../../content/pages/approach.json";
import type { Audience } from "@/content/approach";
import { useSite } from "@/components/SiteLive";
import { CtaBand } from "@/components/CtaBand";
import { LensRow } from "@/components/LensRow";
import { MottoStatement } from "@/components/MottoStatement";
import { PageHeader } from "@/components/PageHeader";
import { ResolutionLine } from "@/components/ResolutionLine";
import { RevealGroup, RevealItem } from "@/components/Reveal";
import { RouteMap } from "@/components/RouteMap";
import { Section } from "@/components/Section";
import { SectionHeader } from "@/components/SectionHeader";
import { pageMottos } from "@/content/mottos";
import type { Localized } from "@/lib/locale";
import { edit, list, liveQueries, useLive } from "@/lib/tina-live";

export function ApproachView({ data }: { data: Localized<{ approach: typeof approachJson & { audiences?: Audience[] } }> }) {
  const { locale, ui } = useSite();
  const { approach } = useLive(liveQueries.approach, data, locale, "pages/approach");
  const { approachIntro, lensesIntro, roadmapIntro, audiencesIntro } = approach;
  const phases = list(approach.phases);
  const audiences = list(approach.audiences);

  return (
    <>
      <PageHeader {...approachIntro} source={approachIntro} blendTo="stone" />

      <Section bg="stone" blendTo="fluid">
        <div className="page-wrap">
          <SectionHeader label={lensesIntro.label} title={lensesIntro.title} source={lensesIntro} />

          <p className="mt-8 max-w-2xl text-slate" {...edit(lensesIntro, "hint")}>
            {lensesIntro.hint}
          </p>
        </div>
        <div className="mt-6">
          <LensRow
            lenses={list(approach.lenses)}
            label={lensesIntro.label}
            resetLabel={lensesIntro.resetLabel}
            resetEdit={edit(lensesIntro, "resetLabel")}
          />
        </div>
      </Section>

      <MottoStatement motto={pageMottos.approach[0]} bg="fluid" blendTo="lavender-tint" />

      <Section bg="lavender-tint" blendTo="fluid">
        <div className="page-wrap">
          <SectionHeader {...roadmapIntro} source={roadmapIntro} />
        </div>
        <div className="mt-6">
          <RouteMap
            stops={phases.map((phase, i) => ({
              name: phase.title,
              card: (
                <>
                  {/* Calmer stop by stop: phase 01 ripples, phase 04 resolves. */}
                  <div className="mb-6 max-sm:hidden">
                    <ResolutionLine variant="partial" compact resolve={(i + 1) / phases.length} />
                  </div>
                  <p className="eyebrow text-purple">
                    {ui.phase} <span {...edit(phase, "number")}>{phase.number}</span>
                    {phase.timeframe && <span {...edit(phase, "timeframe")}> · {phase.timeframe}</span>}
                  </p>
                  <h3 className="mt-2 text-h3 text-charcoal sm:mt-3" {...edit(phase, "title")}>
                    {phase.title}
                  </h3>
                  <p className="mt-2 text-base text-slate sm:mt-3" {...edit(phase, "body")}>
                    {phase.body}
                  </p>
                </>
              ),
            }))}
            plan={approach.integratedPlan}
            label={roadmapIntro.label}
            resetLabel={approach.roadmapResetLabel}
            resetEdit={edit(approach, "roadmapResetLabel")}
          />
        </div>
      </Section>

      <MottoStatement
        motto={pageMottos.approach[1]}
        bg="fluid"
        blendTo={audiences.length > 0 ? "aqua-light" : "lavender-tint"}
      />

      {audiences.length > 0 && (
      <Section bg="aqua-light" blendTo="lavender-tint">
        <div className="page-wrap">
          <SectionHeader {...audiencesIntro} source={audiencesIntro} />
          <RevealGroup as="ul" className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
            {audiences.map((audience, i) => (
              <RevealItem as="li" key={i} className="border-t border-lavender-light pt-6">
                <h3 className="text-h3 text-charcoal" {...edit(audience, "name")}>
                  {audience.name}
                </h3>
                <p className="mt-3 text-slate" {...edit(audience, "body")}>
                  {audience.body}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </Section>
      )}

      <CtaBand />
    </>
  );
}
