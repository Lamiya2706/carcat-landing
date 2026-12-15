/** Smoothly scrolls a horizontal track to `left` with an ease-in-out curve (instantly when motion is reduced). */
export function glideTo(el: HTMLElement, left: number, durationMs = 450): () => void {
  const target = Math.max(0, Math.min(left, el.scrollWidth - el.clientWidth));
  const from = el.scrollLeft;
  const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || Math.abs(target - from) < 1 || typeof requestAnimationFrame !== "function") {
    el.scrollLeft = target;
    return () => {};
  }
  // snapping fights a scripted scroll, so it is switched off while the glide runs
  const snap = el.style.scrollSnapType;
  el.style.scrollSnapType = "none";
  const start = performance.now();
  let frame = 0;
  const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / durationMs);
    el.scrollLeft = from + (target - from) * ease(p);
    if (p < 1) frame = requestAnimationFrame(step);
    else el.style.scrollSnapType = snap;
  };
  frame = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(frame);
    el.style.scrollSnapType = snap;
  };
}

/**
 * Where the track should rest for the chosen card (Figma: Vehicles · horizontal carousel):
 * the first card sits at the start; any other card keeps a slice of the previous car peeking in at the left.
 */
export function restingLeft(cardLeft: number, trackPaddingLeft: number, peek: number): number {
  const left = cardLeft - trackPaddingLeft;
  return left <= 1 ? 0 : Math.max(0, left - peek);
}
