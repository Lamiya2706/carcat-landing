/**
 * The order the person dragged their cars into on My Cars. The backend has no order setting,
 * so it is kept in this browser (localStorage) as a list of car ids.
 */
const KEY = "ccb-car-order";

export function savedOrder(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function saveOrder(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable: the order lasts until the page reloads */
  }
}

/** Cars in the saved order. Cars that aren't in it yet (newly added) stay first, in the backend's order. */
export function sortBySavedOrder<T extends { id: string }>(cars: T[], order: string[] = savedOrder()): T[] {
  const rank = new Map(order.map((id, i) => [id, i]));
  const fresh = cars.filter((c) => !rank.has(c.id));
  const known = cars.filter((c) => rank.has(c.id)).sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
  return [...fresh, ...known];
}

/** `ids` with `id` moved to where `toId` is (before it when moving up, after it when moving down). */
export function moveId(ids: string[], id: string, toId: string): string[] {
  const from = ids.indexOf(id);
  const to = ids.indexOf(toId);
  if (from < 0 || to < 0 || from === to) return ids;
  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}

/** Saves `cars` (in their shown order) with `id` moved to `toId`'s place. */
export function moveCar(cars: { id: string }[], id: string, toId: string) {
  saveOrder(moveId(cars.map((c) => c.id), id, toId));
}
