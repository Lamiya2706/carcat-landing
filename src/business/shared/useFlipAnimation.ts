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
  const lastTops = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tops = new Map<string, number>();
    nodes.current.forEach((el, key) => {
      const top = el.getBoundingClientRect().top;
      tops.set(key, top);
      const before = lastTops.current.get(key);
      const delta = before === undefined ? 0 : before - top;
      if (!reduce && Math.abs(delta) > 1 && typeof el.animate === "function") {
        el.animate([{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }], { duration: DURATION_MS, easing: EASING });
      }
    });
    lastTops.current = tops;
  });

  return useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (el) nodes.current.set(key, el);
      else nodes.current.delete(key);
    },
    [],
  );
}
