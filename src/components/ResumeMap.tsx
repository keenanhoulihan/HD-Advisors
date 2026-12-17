"use client";

import { useRef, useState } from "react";
import type { MapPin, resume } from "@/content/about";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { AMBIENT } from "@/lib/motion";
import { toParagraphs } from "@/lib/text";
import { edit, list } from "@/lib/tina-live";
import { FlowRule } from "./FlowRule";
import { AMERICAS_MAP, MID_ATLANTIC_INSET, type MapFrame } from "@/lib/map-geometry";

/*
 * "Where I've Been": a flat SVG map of the Americas (one static path from
 * scripts/build-map-geometry.mjs, no map library) with clickable pins placed
 * from each pin's latitude and longitude. Washington DC, Charlottesville, and
 * Williamsburg sit too close together at this scale, so pins inside the
 * Mid-Atlantic bounds show in a zoomed inset instead.
 */

const RAD = Math.PI / 180;

const project = (frame: MapFrame, pin: MapPin) => ({
  x: frame.scale * pin.lng * RAD + frame.tx,
  y: -frame.scale * pin.lat * RAD + frame.ty,
});

const inBounds = (frame: MapFrame, pin: MapPin) => {
  const [west, north, east, south] = frame.bounds;
  return pin.lng >= west && pin.lng <= east && pin.lat <= north && pin.lat >= south;
};

// Where the inset sits on the main map: open Atlantic, east of the coast.
const INSET_X = 418;
const INSET_Y = 72;
const INSET_SCALE = 0.72;
const INSET_ROUND = 56;
const INSET_H = MID_ATLANTIC_INSET.height * INSET_SCALE;

/** The land is drawn with ripples, not filled in: one repeating wave per row, sliding slowly sideways. */
const WAVE = 120;
const RIPPLES = Array.from({ length: 106 }, (_, row) => {
  let d = "";
  for (let x = -WAVE; x <= 720; x += 10) {
    const a = (x / WAVE) * 2 * Math.PI + row * 0.16;
    d += `${x > -WAVE ? "L" : "M"}${x} ${(row * 6.6 + 3.4 * Math.sin(a) + 1.4 * Math.sin(a * 2 + row * 0.11)).toFixed(1)}`;
  }
  return d;
}).join("");

const drift = (seconds: number, element: Element) =>
  element.querySelectorAll("[data-drift]").forEach((path) => path.setAttribute("transform", `translate(${((seconds * AMBIENT.ripple * 0.35) % WAVE).toFixed(2)} 0)`));

type Placed = { pin: MapPin; index: number; x: number; y: number };

export function ResumeMap({ content }: { content: (typeof resume)["places"] }) {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useAmbient(ref, drift);
  const { width, height } = AMERICAS_MAP;

  const pins = list(content.pins);
  const placed: Placed[] = pins.map((pin, index) => {
    if (inBounds(MID_ATLANTIC_INSET, pin)) {
      const p = project(MID_ATLANTIC_INSET, pin);
      return { pin, index, x: INSET_X + p.x * INSET_SCALE, y: INSET_Y + p.y * INSET_SCALE };
    }
    return { pin, index, ...project(AMERICAS_MAP, pin) };
  });

  // The small frame on the main map that the inset zooms into.
  const [west, north, east, south] = MID_ATLANTIC_INSET.bounds;
  const nw = project(AMERICAS_MAP, { lat: north, lng: west } as MapPin);
  const se = project(AMERICAS_MAP, { lat: south, lng: east } as MapPin);

  // Kate may remove pins while editing: never point past the end of the list.
  const current = pins[Math.min(active, pins.length - 1)];

  return (
    <div>
      <p className="text-charcoal" {...edit(content, "intro")}>
        {content.intro}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-center lg:gap-12">
        <div ref={ref} className="relative mx-auto w-full max-w-136">
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={content.mapLabel} className="block h-auto w-full">
            <defs>
              {/* The map's edges melt into the background instead of stopping at a frame. */}
              <linearGradient id="map-fade-ramp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.16" stopColor="#fff" />
                <stop offset="0.9" stopColor="#fff" />
                <stop offset="1" stopColor="#fff" stopOpacity="0.2" />
              </linearGradient>
              <mask id="map-fade" maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
                <rect width={width} height={height} fill="url(#map-fade-ramp)" />
              </mask>
              <clipPath id="map-americas">
                <path d={AMERICAS_MAP.path} />
              </clipPath>
              <clipPath id="map-inset">
                <path d={MID_ATLANTIC_INSET.path} />
              </clipPath>
              <clipPath id="map-glass">
                <rect width={MID_ATLANTIC_INSET.width} height={MID_ATLANTIC_INSET.height} rx={INSET_ROUND} />
              </clipPath>
            </defs>
            <g mask="url(#map-fade)">
              <path d={AMERICAS_MAP.path} className="fill-white/35" />
              <g clipPath="url(#map-americas)">
                <path data-drift="" d={RIPPLES} className="fill-none stroke-purple/55" strokeWidth={0.75} vectorEffect="non-scaling-stroke" />
              </g>
            </g>

            {/* The spot the inset looks into, and the line that leads to it. */}
            <circle cx={(nw.x + se.x) / 2} cy={(nw.y + se.y) / 2} r={(se.x - nw.x) / 1.7} className="fill-white/60 stroke-purple" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <path
              d={`M${(nw.x + se.x) / 2 + (se.x - nw.x) / 1.7} ${(nw.y + se.y) / 2}C${INSET_X - 30} ${(nw.y + se.y) / 2} ${INSET_X - 40} ${INSET_Y + INSET_H / 2} ${INSET_X} ${INSET_Y + INSET_H / 2}`}
              className="fill-none stroke-purple"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />

            <g transform={`translate(${INSET_X} ${INSET_Y}) scale(${INSET_SCALE})`}>
              <g clipPath="url(#map-glass)">
                <rect width={MID_ATLANTIC_INSET.width} height={MID_ATLANTIC_INSET.height} className="fill-white/45" />
                <g clipPath="url(#map-inset)">
                  <path data-drift="" d={RIPPLES} className="fill-none stroke-purple/55" strokeWidth={0.75} vectorEffect="non-scaling-stroke" />
                </g>
              </g>
              <rect
                width={MID_ATLANTIC_INSET.width}
                height={MID_ATLANTIC_INSET.height}
                rx={INSET_ROUND}
                className="fill-none stroke-purple"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            </g>
            <text x={INSET_X} y={INSET_Y - 10} className="fill-slate text-[15px] font-medium tracking-[0.2em] uppercase">
              {content.insetLabel}
            </text>
          </svg>

          {/* Pins are real buttons laid over the map, so they take focus and clicks like any control. */}
          {placed.map(({ pin, index, x, y }) => {
            const selected = index === active;
            return (
              <button
                key={index}
                type="button"
                aria-pressed={selected}
                aria-label={pin.place}
                title={pin.place}
                onClick={() => setActive(index)}
                className="group absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full sm:size-10"
                style={{ left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%` }}
              >
                {pin.isRegion ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-7 rounded-full border-[1.5px] border-purple transition-[background-color] duration-200 ease-out sm:size-9",
                      selected ? "bg-purple/15" : "bg-transparent group-hover:bg-purple/10",
                    )}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "rounded-full bg-purple ring-white transition-[width,height] duration-200 ease-out motion-reduce:transition-none",
                      selected ? "size-4 ring-4 outline-[1.5px] outline-offset-4 outline-purple outline-solid" : "size-2.5 ring-2 group-hover:size-3.5",
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div>
          {current && (
            <div aria-live="polite" className="lg:min-h-84">
              <p className="eyebrow text-purple" {...edit(current, "place")}>
                {current.place}
              </p>
              <h3 className="mt-3 text-motto text-charcoal" {...edit(current, "title")}>
                {current.title}
              </h3>
              <div className="mt-3 space-y-4 text-charcoal" {...edit(current, "body")}>
                {toParagraphs(current.body).map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}

          {/* The same places as a list: easier on small screens and for keyboard users. */}
          <FlowRule className="mt-6" />
          <ul className="mt-3 grid grid-cols-2 gap-x-6">
            {pins.map((pin, index) => (
              <li key={index}>
                <button
                  type="button"
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                  className={cn(
                    "group flex cursor-pointer items-center gap-3 py-2 text-left text-base transition-colors duration-300 ease-out",
                    index === active ? "font-medium text-purple" : "text-charcoal hover:text-purple",
                  )}
                >
                  <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full transition-[background-color,scale] duration-300", index === active ? "scale-125 bg-purple" : "bg-lavender group-hover:bg-purple")} />
                  {pin.place}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
