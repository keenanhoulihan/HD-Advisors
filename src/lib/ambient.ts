import { useEffect, type RefObject } from "react";
import { AMBIENT } from "@/lib/motion";

/**
 * Runs `frame(seconds)` on every animation frame while `ref` is on screen, for
 * slow decorative motion. The clock eases up to speed and pauses off screen.
 * Never runs under prefers-reduced-motion. Keep `frame` stable (module scope
 * or useCallback).
 */
export function useAmbient(ref: RefObject<Element | null>, frame: (seconds: number, element: Element) => void) {
  useEffect(() => {
    const element = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!element) return;
    let request = 0;
    let visible = false;
    let last = 0;
    let running = 0;
    let clock = 0;

    const tick = (now: number) => {
      const delta = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      running += delta;
      clock += delta * Math.min(1, running / AMBIENT.rampUp);
      frame(clock, element);
      request = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(request);
      last = 0;
      if (visible && motion.matches) request = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    motion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, [ref, frame]);
}
