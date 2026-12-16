"use client";

import { useInView } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type approachJson from "../../content/pages/approach.json";
import { cn } from "@/lib/cn";
import { buildMap, closeUp, overview, routeAt, STOPS, stopsFor, type Camera } from "@/lib/lens-map";
import { MAP } from "@/lib/motion";
import { edit } from "@/lib/tina-live";
import { DotTrack } from "./DotTrack";
import { lensIllustrations, PlanIllustration } from "./LensIllustrations";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

type Lens = (typeof approachJson.lenses)[number];
type Plan = typeof approachJson.integratedPlan;

/**
 * Four Lenses as stops on one route (CLAUDE.md "Lens map"). Picking a stop
 * zooms in and opens its lens; picking another pulls back, follows the route,
 * and zooms in again. The camera writes straight to the SVG and the pins, so
 * React only renders when the chosen stop changes.
 *
 * With `plan` (/approach) the route ends at a fifth stop, the integrated plan,
 * and the whole map turns green on the way there (`data-plan`, globals.css).
 */
export function LensMap({ lenses, plan, summaries = false, label, resetLabel, resetEdit }: {
  lenses: Lens[];
  plan?: Plan;
  /** Also show each lens's one-line summary on its card. */
  summaries?: boolean;
  /** Names the map and its dots for screen readers. */
  label: string;
  resetLabel: string;
  resetEdit?: { "data-tina-field"?: string };
}) {
  const hasPlan = !!plan;
  const frame = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const camera = useRef<Camera | null>(null);
  const request = useRef(0);
  /** The stop the camera is resting on: null on the overview or mid-flight. */
  const resting = useRef<number | null>(null);
  const activeRef = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);
  /** Seconds until the card opens, as the camera lands. */
  const [cardDelay, setCardDelay] = useState(0);
  // Drawn only once it is near, so the map never weighs on the first load.
  const near = useInView(frame, { once: true, margin: "600px 0px" });
  const seen = useInView(frame, { once: true, amount: 0.35 });
  const map = useMemo(() => (near ? buildMap(hasPlan) : null), [near, hasPlan]);
  const stops = lenses.slice(0, STOPS.length);
  const names = [...stops.map((lens) => lens.name), ...(plan ? [plan.title] : [])];
  const planIndex = plan ? stops.length : -1;
  const atPlan = active !== null && active === planIndex;

  const aspect = () => (frame.current ? frame.current.clientWidth / Math.max(1, frame.current.clientHeight) : 2);
  const target = useCallback((stop: number | null) => (stop === null ? overview(aspect(), hasPlan) : closeUp(stop, aspect())), [hasPlan]);

  const place = useCallback((next: Camera) => {
    camera.current = next;
    const box = frame.current;
    if (!box) return;
    const scale = box.clientWidth / next.width;
    const left = next.x - next.fx * next.width;
    const top = next.y - (next.fy * box.clientHeight) / scale;
    svg.current?.setAttribute("viewBox", `${left} ${top} ${next.width} ${box.clientHeight / scale}`);
    // Side streets and buildings come into view as the camera closes in.
    const wide = overview(aspect(), hasPlan).width;
    const close = Math.min(1, Math.max(0, Math.log(wide / next.width) / Math.log(wide / closeUp(0, aspect()).width)));
    box.style.setProperty("--scale", scale.toFixed(3));
    box.style.setProperty("--close", close.toFixed(3));
    const positions = stopsFor(hasPlan);
    pins.current.forEach((pin, i) => {
      if (pin) pin.style.transform = `translate(${(positions[i][0] - left) * scale}px, ${(positions[i][1] - top) * scale}px)`;
    });
  }, [hasPlan]);

  useEffect(() => {
    const box = frame.current;
    if (!box) return;
    const fit = () => {
      cancelAnimationFrame(request.current);
      place(target(activeRef.current));
      resting.current = activeRef.current;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    fit();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(request.current);
    };
  }, [place, target]);

  const go = (stop: number | null) => {
    if (stop === activeRef.current) return;
    const from = camera.current ?? target(null);
    const to = target(stop);
    const start = resting.current;
    activeRef.current = stop;
    resting.current = null;
    setActive(stop);
    cancelAnimationFrame(request.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      place(to);
      resting.current = stop;
      return;
    }
    const travels = start !== null && stop !== null;
    const duration = travels ? MAP.travel : MAP.zoom;
    setCardDelay(duration * MAP.card);
    // Between stops the camera rises most of the way back to the overview.
    const rise = travels ? Math.log((target(null).width * MAP.rise) / to.width) : 0;
    let began = 0;
    const step = (now: number) => {
      began ||= now;
      const t = Math.min(1, (now - began) / 1000 / duration);
      const k = ease(t);
      const [x, y] = travels ? routeAt(mix(start, stop, k), hasPlan) : [mix(from.x, to.x, k), mix(from.y, to.y, k)];
      place({
        x,
        y,
        fx: mix(from.fx, to.fx, k),
        fy: mix(from.fy, to.fy, k),
        width: Math.exp(mix(Math.log(from.width), Math.log(to.width), k) + rise * Math.sin(Math.PI * t) ** 2),
      });
      if (t < 1) request.current = requestAnimationFrame(step);
      else resting.current = stop;
    };
    request.current = requestAnimationFrame(step);
  };

  const reset = () => {
    const stop = activeRef.current;
    go(null);
    if (stop !== null) pins.current[stop]?.focus({ preventScroll: true });
  };

  return (
    <div className="lens-shell" data-plan={atPlan || undefined} onKeyDown={(event) => event.key === "Escape" && reset()}>
      <div
        ref={frame}
        role="group"
        aria-label={label}
        data-zoomed={active !== null || undefined}
        className="lens-map relative h-[34rem] w-full overflow-hidden sm:h-[40rem]"
      >
        <div aria-hidden="true" className="lens-wash absolute inset-0" />
        <svg
          ref={svg}
          preserveAspectRatio="none"
          fill="none"
          className={cn("absolute inset-0 size-full transition-opacity duration-1000", map ? "opacity-100" : "opacity-0")}
          aria-hidden="true"
          focusable="false"
        >
          {map && <MapArt map={map} drawn={seen} />}
        </svg>

        {names.map((name, i) => (
          <button
            key={i}
            ref={(element) => {
              pins.current[i] = element;
            }}
            type="button"
            aria-pressed={active === i}
            onClick={() => go(i)}
            className="group absolute -top-7 -left-7 flex size-14 cursor-pointer items-center justify-center rounded-full"
          >
            <span
              className={cn(
                "absolute size-9 rounded-full border border-purple/50 bg-offwhite/60 transition-[scale] duration-500 ease-out",
                active === i ? "scale-[1.8]" : "group-hover:scale-125",
              )}
            />
            <span className="relative size-2.5 rounded-full bg-purple" />
            <span className={cn(
                "absolute text-sm leading-tight font-medium whitespace-nowrap text-charcoal [text-shadow:0_0_6px_var(--offwhite),0_0_6px_var(--offwhite),0_0_10px_var(--offwhite)] sm:text-base",
                // These two sit off center, clear of the route and the screen edge.
                i === planIndex
                  ? "right-4 top-13 sm:top-auto sm:right-13"
                  : i === STOPS.length - 1
                    ? "right-10 bottom-12"
                    : "top-14 left-1/2 -translate-x-1/2",
              )}>
              {name}
            </span>
          </button>
        ))}

        {/* One card per lens, cross-fading. The text is also the announcement for screen readers. */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-x-4 bottom-6 grid items-end sm:inset-x-auto sm:top-0 sm:right-[max(2.5rem,calc(50vw-35.5rem))] sm:bottom-0 sm:w-[24rem] sm:items-center"
        >
          {stops.map((lens, i) => {
            const Illustration = lensIllustrations[i];
            return (
              <MapCard key={i} open={active === i} delay={cardDelay} resetLabel={resetLabel} resetEdit={resetEdit} onReset={reset}>
                {Illustration && <Illustration className="mb-6 h-24 w-auto max-sm:hidden" />}
                <p className="eyebrow text-purple">Lens {String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-h3 text-charcoal sm:mt-3" {...edit(lens, "name")}>
                  {lens.name}
                </h3>
                {summaries && (
                  <p className="mt-2 text-base font-medium text-charcoal sm:mt-3" {...edit(lens, "summary")}>
                    {lens.summary}
                  </p>
                )}
                <p className="mt-2 text-base text-slate sm:mt-3" {...edit(lens, "detail")}>
                  {lens.detail}
                </p>
              </MapCard>
            );
          })}
          {plan && (
            <MapCard open={atPlan} delay={cardDelay} resetLabel={resetLabel} resetEdit={resetEdit} onReset={reset}>
              <PlanIllustration className="mb-6 h-24 w-auto max-sm:hidden" />
              <p className="eyebrow text-purple" {...edit(plan, "label")}>
                {plan.label}
              </p>
              <h3 className="mt-2 text-h3 text-charcoal sm:mt-3" {...edit(plan, "title")}>
                {plan.title}
              </h3>
              <p className="mt-2 text-base text-slate sm:mt-3" {...edit(plan, "body")}>
                {plan.body}
              </p>
            </MapCard>
          )}
        </div>
      </div>
      <div className="page-wrap">
        <DotTrack label={label} labels={names} active={active} onSelect={go} className="mt-4" />
      </div>
    </div>
  );
}

function MapCard({
  open,
  delay,
  resetLabel,
  resetEdit,
  onReset,
  children,
}: {
  open: boolean;
  delay: number;
  resetLabel: string;
  resetEdit?: { "data-tina-field"?: string };
  onReset: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden={!open}
      style={{ transitionDelay: open ? `${delay}s` : "0s" }}
      className={cn(
        "col-start-1 row-start-1 bg-offwhite/90 p-6 backdrop-blur-sm transition-[opacity,translate,visibility] duration-600 ease-out motion-reduce:transition-none sm:p-9",
        open ? "pointer-events-auto opacity-100" : "invisible translate-y-3 opacity-0",
      )}
    >
      {children}
      <button
        type="button"
        onClick={onReset}
        className="link-underline mt-4 cursor-pointer text-base text-purple sm:mt-6"
        {...resetEdit}
      >
        {resetLabel}
      </button>
    </div>
  );
}

function MapArt({ map, drawn }: { map: ReturnType<typeof buildMap>; drawn: boolean }) {
  const hairline = { vectorEffect: "non-scaling-stroke" } as const;
  return (
    <>
      <path d={map.parks} fill="var(--map-park)" />
      <path d={map.streets} className="lens-map-detail" stroke="var(--map-street)" strokeWidth={0.75} {...hairline} />
      {map.buildings.map((d, i) => (
        <path key={i} d={d} className="lens-map-buildings" stroke="var(--map-line)" strokeWidth={0.75} {...hairline} />
      ))}
      <path d={map.river} stroke="var(--map-water)" strokeWidth={20} strokeLinejoin="round" />
      <path d={map.avenues} stroke="var(--map-avenue)" strokeWidth={0.9} {...hairline} />
      <path d={map.lake} fill="var(--map-water)" />
      {map.waves.map((d, i) => (
        <path key={i} d={d} stroke="var(--map-line)" strokeWidth={0.75} opacity={0.8 - i * 0.12} {...hairline} />
      ))}
      {/* The route draws itself once, when the map comes into view. */}
      <path d={map.route} stroke="var(--purple)" pathLength={1} strokeDasharray={1} className={cn("lens-map-route", drawn && "is-drawn")} />
    </>
  );
}
