import type { ServiceVisit } from "./types";

/**
 * Two columns (Figma): the chosen visit alone on the left, every other visit on the right, newest first.
 * Choosing a visit on the right swaps it with the one on the left. One column keeps the date order.
 */
export function historyColumns(visits: ServiceVisit[], selectedId: string | null, columnCount: number): ServiceVisit[][] {
  if (columnCount < 2) return [visits];
  const selected = visits.find((v) => v.id === selectedId) ?? visits[0];
  if (!selected) return [[], []];
  return [[selected], visits.filter((v) => v !== selected)];
}
