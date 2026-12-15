import { daysBetween, todayIso, type IsoDate } from "../../shared/dates";
import type { ScheduleItem } from "./types";

export type ProgressTone = "success" | "warning" | "error";

export type ServiceProgress = {
  /** Share of the interval still left, 0–1. */
  left: number;
  tone: ProgressTone;
};

/** Below these shares left, the bar turns orange, then red (Figma: 75% green, 43% orange, 4% red). */
const WARNING_BELOW = 0.5;
const ERROR_BELOW = 0.15;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * How much of the service interval is left: whichever runs out first, distance or time.
 * Items that are not scheduled or were never serviced count as due (0% left). Worked out here from the last
 * and next service and the car's mileage; the backend's own share is used only when that can't be done
 * (as of 2026-12-15 it sends 0% used even for long overdue services).
 */
export function serviceProgress(item: Pick<ScheduleItem, "last" | "next" | "used">, mileageKm: number, today: IsoDate = todayIso()): ServiceProgress {
  let used = 1;
  if (item.last && item.next) {
    const byKm = (mileageKm - item.last.km) / Math.max(1, item.next.km - item.last.km);
    const byTime = item.last.date && item.next.date ? daysBetween(item.last.date, today) / Math.max(1, daysBetween(item.last.date, item.next.date)) : 0;
    used = clamp01(Math.max(byKm, byTime));
  } else if (item.next && item.used !== null) used = clamp01(item.used);
  const left = 1 - used;
  const tone: ProgressTone = left >= WARNING_BELOW ? "success" : left >= ERROR_BELOW ? "warning" : "error";
  return { left, tone };
}

/** Whole percent for the "Left: 75%" / "Used: 25%" labels; the two always add up to 100. */
export const percentLeft = (left: number) => Math.round(left * 100);

/** Table order: visible items as the backend sends them, then the hidden ones. */
export const hiddenLast = <T extends { hidden: boolean }>(items: T[]) => [...items.filter((i) => !i.hidden), ...items.filter((i) => i.hidden)];
