"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { AMBIENT } from "@/lib/motion";

const LINES = 5;
const WIDTH = 600;
const MIDDLE = 14;

function line(i: number, seconds: number, energy: number) {
  let d = "";
  for (let x = 0; x <= WIDTH; x += 12) {
    const u = x / WIDTH;
    const inside = Math.sin(Math.PI * u) ** 1.2;
    const t = seconds * AMBIENT.reach * 2.4;
    const y = (i - (LINES - 1) / 2) * 1.5 + 3.4 * Math.sin(u * 13 - t + i * 0.32) + 1.8 * Math.sin(u * 27 - t * 1.4 + i * 0.4);
    d += `${x ? "L" : "M"}${x} ${(MIDDLE + y * inside * energy).toFixed(2)}`;
  }
  return d;
}

/**
 * A form field on one thin line instead of in a box. While someone is writing
 * the line opens into a few ripples, a little livelier with each keystroke,
 * and it settles back into one line when they move on.
 */
export function FieldLine({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const energy = useRef(0);
  const boost = useRef(0);

  useEffect(() => {
    const element = ref.current;
    const onInput = () => {
      boost.current = Math.min(1, boost.current + 0.3);
    };
    element?.addEventListener("input", onInput);
    return () => element?.removeEventListener("input", onInput);
  }, []);

  const draw = useCallback((seconds: number, element: Element) => {
    const focused = element.matches(":focus-within");
    if (!focused && energy.current === 0) return;
    boost.current *= 0.97;
    energy.current += ((focused ? 0.75 + boost.current * 0.9 : 0) - energy.current) * 0.07;
    if (!focused && energy.current < 0.004) energy.current = 0;
    element.querySelectorAll("[data-ripple]").forEach((path, i) => {
      path.setAttribute("d", line(i, seconds, energy.current));
      (path as SVGPathElement).style.opacity = i === (LINES - 1) / 2 ? "1" : `${Math.min(1, energy.current * 2)}`;
    });
  }, []);
  useAmbient(ref, draw);

  return (
    <div ref={ref} className="field-line relative mt-1">
      {children}
      <svg
        viewBox={`0 0 ${WIDTH} ${MIDDLE * 2}`}
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute inset-x-0 -bottom-3.5 h-7 w-full text-purple"
        aria-hidden="true"
        focusable="false"
      >
        {Array.from({ length: LINES }, (_, i) => (
          <path
            key={i}
            data-ripple=""
            d={`M0 ${MIDDLE}H${WIDTH}`}
            stroke="currentColor"
            strokeWidth={0.75}
            vectorEffect="non-scaling-stroke"
            className={i === (LINES - 1) / 2 ? "field-line-main" : undefined}
            style={{ opacity: i === (LINES - 1) / 2 ? 1 : 0 }}
          />
        ))}
      </svg>
    </div>
  );
}
