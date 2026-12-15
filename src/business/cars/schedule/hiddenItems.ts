/**
 * Which schedule rows the person collapsed with "Hide", per car. The backend has no hide setting,
 * so it is kept in this browser (localStorage).
 */
const KEY = "ccb-hidden-schedule";

function readAll(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, string[]>;
  } catch {
    return {};
  }
}

export const hiddenItems = (vehicleId: string) => new Set(readAll()[vehicleId] ?? []);

export function setItemHidden(vehicleId: string, itemId: string, hidden: boolean) {
  const all = readAll();
  const ids = new Set(all[vehicleId] ?? []);
  if (hidden) ids.add(itemId);
  else ids.delete(itemId);
  all[vehicleId] = [...ids];
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable: the row stays hidden until the page reloads */
  }
}
