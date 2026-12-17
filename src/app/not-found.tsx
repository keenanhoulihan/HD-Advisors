"use client";

import { ButtonLink } from "@/components/ButtonLink";
import { ResolutionLine } from "@/components/ResolutionLine";
import { useSite } from "@/components/SiteLive";

export default function NotFound() {
  const { ui, href } = useSite();
  return (
    <section className="py-24 sm:py-32">
      <div className="page-wrap max-w-3xl">
        <p className="eyebrow text-purple">{ui.notFoundLabel}</p>
        <h1 className="mt-5 text-h2 text-charcoal">{ui.notFoundTitle}</h1>
        <ResolutionLine variant="rule" className="mt-6" />
        <p className="mt-6 text-charcoal">{ui.notFoundBody}</p>
        <ButtonLink href={href("/")} className="mt-10">
          {ui.notFoundButton}
        </ButtonLink>
      </div>
    </section>
  );
}
