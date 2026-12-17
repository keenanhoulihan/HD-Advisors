"use client";

import { ReachOut } from "./ReachOut";
import { RevealGroup, RevealItem } from "./Reveal";
import { Section } from "./Section";
import { SectionHeader } from "./SectionHeader";
import { useSite } from "./SiteLive";
import { edit } from "@/lib/tina-live";

/**
 * Closing call to action on lavender tint (Tint colorway). Backgrounds stay
 * light. Always the last band, so it blends into the fluid footer. Copy is
 * Site Settings in Tina.
 */
export function CtaBand() {
  const { site, href } = useSite();
  const { cta } = site;
  return (
    <Section bg="lavender-tint" blendTo="fluid" padding="pt-20 pb-20 sm:pt-28 sm:pb-28">
      <RevealGroup>
        <SectionHeader
          align="center"
          className="px-5"
          label={cta.label}
          title={cta.title}
          intro={cta.body}
          source={cta}
          fields={{ intro: "body" }}
        />
        <RevealItem className="mt-6" {...edit(cta, "button")}>
          <ReachOut href={href("/contact")}>{cta.button}</ReachOut>
        </RevealItem>
      </RevealGroup>
    </Section>
  );
}
