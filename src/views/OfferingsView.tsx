"use client";

import type offeringsJson from "../../content/pages/offerings.json";
import { CtaBand } from "@/components/CtaBand";
import { Horizon } from "@/components/Horizon";
import { MottoStatement } from "@/components/MottoStatement";
import { PageHeader } from "@/components/PageHeader";
import { OfferingScene } from "@/components/OfferingScene";
import { RevealGroup, RevealItem } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeader } from "@/components/SectionHeader";
import { pageMottos } from "@/content/mottos";
import { cn } from "@/lib/cn";
import { toParagraphs } from "@/lib/text";
import { edit, list, liveQueries, useLive } from "@/lib/tina-live";

/** Kate's titles often run "Name: explanation" or "Name + more". The name leads; the rest sits under it. */
function splitTitle(title: string) {
  const at = title.search(/: | \+ /);
  if (at < 0) return { main: title, rest: "" };
  return { main: title.slice(0, at), rest: title.slice(at).replace(/^: /, "").trim() };
}

export function OfferingsView({ data }: { data: { offerings: typeof offeringsJson } }) {
  const { offerings } = useLive(liveQueries.offerings, data, "pages/offerings");
  const { intro, available, comingSoon } = offerings;
  // The "Available now" toggle sorts each offering into its section as Kate flips it.
  const availableOfferings = list(offerings.offerings).filter((offering) => offering.availableNow);
  const comingSoonOfferings = list(offerings.offerings).filter((offering) => !offering.availableNow);

  return (
    <>
      <PageHeader
        label={intro.label}
        title={intro.title}
        titleAside={intro.season}
        intro={intro.intro}
        source={intro}
        blendTo="lavender-tint"
      />

      <Section bg="lavender-tint" blendTo="fluid">
        <div className="page-wrap">
          <SectionHeader label={available.label} title={available.title} source={available} />
          <ol className="mt-16 space-y-24 sm:mt-20 lg:space-y-36">
            {availableOfferings.map((offering, i) => {
              const { main, rest } = splitTitle(offering.title);
              return (
                <RevealGroup as="li" key={i} className="grid items-center gap-x-20 gap-y-10 lg:grid-cols-2">
                  <RevealItem className={cn("text-center", i % 2 === 1 && "lg:order-2")}>
                    <OfferingScene drawing={offering.drawing} index={i} className="mx-auto max-w-xl" />
                    {offering.hook && (
                      <p className="mx-auto mt-6 max-w-lg text-motto text-balance text-purple" {...edit(offering, "hook")}>
                        {/* Hyphenated words stay on one line. */}
                        {offering.hook.split(/(\S+-\S+)/).map((part, j) => (j % 2 ? <span key={j} className="whitespace-nowrap">{part}</span> : part))}
                      </p>
                    )}
                  </RevealItem>
                  <RevealItem>
                    <p className="eyebrow text-purple">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-4 text-motto text-balance text-charcoal" {...edit(offering, "title")}>
                      {main}
                      {rest && <span className="mt-3 block text-h3 text-purple">{rest}</span>}
                    </h3>
                    <div className="mt-6 max-w-xl space-y-4 text-slate" {...edit(offering, "body")}>
                      {toParagraphs(offering.body).map((paragraph, j) => (
                        <p key={j}>{paragraph}</p>
                      ))}
                    </div>
                  </RevealItem>
                </RevealGroup>
              );
            })}
          </ol>
        </div>
      </Section>

      <MottoStatement
        motto={pageMottos.offerings[0]}
        bg="fluid"
        blendTo={comingSoonOfferings.length > 0 ? "stone" : "lavender-tint"}
      />

      {comingSoonOfferings.length > 0 && (
        <Section bg="stone" blendTo="lavender-tint">
          <div className="page-wrap">
            <SectionHeader label={comingSoon.label} title={comingSoon.title} intro={comingSoon.intro} source={comingSoon} />
            <div className="mt-14">
              <Horizon>
                {comingSoonOfferings.map((offering, i) => {
                  const { main, rest } = splitTitle(offering.title);
                  return (
                    <div key={i}>
                      <h3 className="text-h3 text-balance text-charcoal" {...edit(offering, "title")}>
                        {main}
                        {rest && <span className="mt-2 block text-body text-purple">{rest}</span>}
                      </h3>
                      <div className="mx-auto max-w-md" {...edit(offering, "body")}>
                        {toParagraphs(offering.body).map((paragraph, j) => (
                          <p key={j} className="mt-4 text-slate">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </Horizon>
            </div>
          </div>
        </Section>
      )}

      <CtaBand />
    </>
  );
}
