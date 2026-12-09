import { useCallback, useLayoutEffect, useRef } from "react";

const DURATION_MS = 450;
const EASING = "cubic-bezier(.2,.8,.2,1)";

/**
 * Animates elements to their new place when a list reorders (FLIP: measure First and Last, Invert, Play).
 * Give each item `ref={flip(key)}`; on every render that moves an item, it glides from where it was.
 * Does nothing when the person prefers reduced motion.
 */
export function useFlipAnimation() {
  const nodes = useRef(new Map<string, HTMLElement>());
  const lastPlaces = useRef(new Map<string, { x: number; y: number }>());

  useLayoutEffect(() => {
    const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const places = new Map<string, { x: number; y: number }>();
    nodes.current.forEach((el, key) => {
      const box = el.getBoundingClientRect();
      places.set(key, { x: box.left, y: box.top });
      const before = lastPlaces.current.get(key);
      const dx = before ? before.x - box.left : 0;
      const dy = before ? before.y - box.top : 0;
      if (!reduce && (Math.abs(dx) > 1 || Math.abs(dy) > 1) && typeof el.animate === "function") {
        el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], { duration: DURATION_MS, easing: EASING });
      }
    });
    lastPlaces.current = places;
  });

  return useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (el) nodes.current.set(key, el);
      else nodes.current.delete(key);
    },
    [],
  );
}
