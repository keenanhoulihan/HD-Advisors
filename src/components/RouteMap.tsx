"use client";

import { useInView } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type approachJson from "../../content/pages/approach.json";
import { cn } from "@/lib/cn";
import { buildMap, closeUp, overview, routeAt, STOPS, stopsFor, type Camera } from "@/lib/lens-map";
import { MAP } from "@/lib/motion";
import { edit } from "@/lib/tina-live";
import { DotTrack } from "./DotTrack";
import { PlanIllustration } from "./LensIllustrations";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** A place on the route: its name on the map, and what its card says. */
export type Stop = { name: string; card: React.ReactNode };
type Plan = typeof approachJson.integratedPlan;

/**
 * Stops on one route through an invented city (CLAUDE.md "Route map"). Picking
 * a stop zooms in and opens its card; picking another pulls back, follows the route,
 * and zooms in again. The camera writes straight to the SVG and the pins, so
 * React only renders when the chosen stop changes.
 *
 * With `plan` (/approach) the route ends at a fifth stop, the integrated plan,
 * and the whole map turns green on the way there (`data-plan`, globals.css).
 */
export function RouteMap({ stops: allStops, plan, label, resetLabel, resetEdit }: {
  /** At most four. */
  stops: Stop[];
  plan?: Plan;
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
  const stops = allStops.slice(0, STOPS.length);
  const names = [...stops.map((stop) => stop.name), ...(plan ? [plan.title] : [])];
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
      delete box.dataset.moving;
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
    delete frame.current?.dataset.moving;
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
    // Names step aside while the camera flies, so no text slides or shimmers.
    if (frame.current) frame.current.dataset.moving = "";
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
      else {
        resting.current = stop;
        delete frame.current?.dataset.moving;
      }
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
            {/* Above the stops where the route peaks, below the rest, so it never runs through a name. */}
            <span
              className={cn(
                "route-label absolute left-1/2 w-max -translate-x-1/2 rounded-full bg-offwhite/90 px-3 py-1 text-center text-sm leading-tight font-medium text-charcoal sm:text-base",
                "max-sm:rounded-lg max-sm:px-2 max-sm:text-[0.8125rem] max-sm:text-balance",
                i % 2 === 1 ? "bottom-[calc(50%+var(--clear))]" : "top-[calc(50%+var(--clear))]",
                i === planIndex ? "max-sm:right-3 max-sm:left-auto max-sm:mt-2 max-sm:max-w-32 max-sm:translate-x-0" : "max-sm:max-w-24",
                active === i ? "[--clear:2.6rem]" : "[--clear:1.6rem]",
              )}
            >
              {name}
            </span>
          </button>
        ))}

        {/* One card per stop, cross-fading. The text is also the announcement for screen readers. */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-x-4 bottom-6 grid items-end sm:inset-x-auto sm:top-0 sm:right-[max(2.5rem,calc(50vw-35.5rem))] sm:bottom-0 sm:w-[24rem] sm:items-center"
        >
          {stops.map((stop, i) => (
            <MapCard key={i} open={active === i} delay={cardDelay} resetLabel={resetLabel} resetEdit={resetEdit} onReset={reset}>
              {stop.card}
            </MapCard>
          ))}
          {plan && (
            <MapCard open={atPlan} delay={cardDelay} resetLabel={resetLabel} resetEdit={resetEdit} onReset={reset}>
              <PlanIllustration className="mb-6 h-24 w-auto max-sm:hidden" />
              <p className="eyebrow text-purple" {...edit(plan, "label")}>
                {plan.label}
              </p>
              <h3 className="mt-2 text-h3 text-charcoal sm:mt-3 sm:text-motto" {...edit(plan, "title")}>
                {plan.title}
              </h3>
              <p className="mt-2 text-base text-charcoal sm:mt-4 sm:text-body" {...edit(plan, "body")}>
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
      data-open={open || undefined}
      style={{ "--card-delay": open ? `${delay}s` : "0s" } as React.CSSProperties}
      className="map-card relative isolate col-start-1 row-start-1 p-2 sm:p-4"
    >
      {/* No box: a pool of light that melts into the map, so the words read clearly. */}
      <span aria-hidden="true" className="map-card-glow absolute -z-10" />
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
