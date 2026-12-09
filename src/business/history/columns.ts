import type { ServiceVisit } from "./types";

/** Rough card height in rows: the header and date line, plus every invoice line when the card starts open. */
function weight(v: ServiceVisit, open: boolean) {
  if (!open) return 4;
  const lines = (v.package ? 2 : 0) + (v.services.length ? v.services.length + 1 : 0) + (v.products.length ? v.products.length + 1 : 0);
  return 4 + lines + (v.inspection ? 2 + (v.inspection.note ? 3 : 0) : 0) + 4;
}

/**
 * Splits the visits into columns, each card going to the shortest column so far (Figma: the open card
 * on the left, the closed ones on the right). Worked out from how the cards start, so a card never
 * jumps to the other column when it is opened or closed.
 */
export function splitIntoColumns(visits: ServiceVisit[], columnCount: number, initiallyOpen: Set<string>) {
  const columns: ServiceVisit[][] = Array.from({ length: columnCount }, () => []);
  const heights = new Array<number>(columnCount).fill(0);
  for (const v of visits) {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(v);
    heights[shortest] += weight(v, initiallyOpen.has(v.id));
  }
  return columns;
}
