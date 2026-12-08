import { z } from "zod";
import { todayIso } from "../../../shared/dates";
import { MAX_MILEAGE, REQUIRED } from "../../form/schema";
import type { TransmissionType } from "../../schedule/types";

/**
 * Zod rules of the schedule and mileage pop-ups. They depend on the car (its mileage), so each is a
 * factory. Fields are strings as typed; messages are English source strings for t().
 */
const AFTER_LAST = "The next service must come after the last one.";

type Ctx = z.RefinementCtx;
const issue = (ctx: Ctx, path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });

function checkLast(v: { lastDate: string; lastKm: string }, mileageKm: number, ctx: Ctx) {
  if (!v.lastDate) issue(ctx, "lastDate", REQUIRED);
  else if (v.lastDate > todayIso()) issue(ctx, "lastDate", "The last service can't be in the future.");
  if (!v.lastKm) issue(ctx, "lastKm", REQUIRED);
  else if (Number(v.lastKm) > mileageKm) issue(ctx, "lastKm", "This is more than the car's current mileage.");
}

export const addScheduleSchema = (mileageKm: number, needsTransmission: boolean) =>
  z
    .object({ transmission: z.string(), lastDate: z.string(), lastKm: z.string(), never: z.boolean() })
    .superRefine((v, ctx) => {
      if (needsTransmission && !v.transmission) issue(ctx, "transmission", REQUIRED);
      if (!v.never) checkLast(v, mileageKm, ctx);
    })
    .transform((v) => ({
      last: v.never ? null : { date: v.lastDate, km: Number(v.lastKm) },
      transmissionType: needsTransmission ? (v.transmission as TransmissionType) : undefined,
    }));

export const editScheduleSchema = (mileageKm: number) =>
  z
    .object({ lastDate: z.string(), lastKm: z.string(), nextDate: z.string(), nextKm: z.string() })
    .superRefine((v, ctx) => {
      checkLast(v, mileageKm, ctx);
      if (!v.nextDate) issue(ctx, "nextDate", REQUIRED);
      else if (v.lastDate && v.nextDate <= v.lastDate) issue(ctx, "nextDate", AFTER_LAST);
      if (!v.nextKm) issue(ctx, "nextKm", REQUIRED);
      else if (v.lastKm && Number(v.nextKm) <= Number(v.lastKm)) issue(ctx, "nextKm", AFTER_LAST);
    })
    .transform((v) => ({
      last: { date: v.lastDate, km: Number(v.lastKm) },
      next: { date: v.nextDate, km: Number(v.nextKm) },
    }));

/** The odometer only goes up. */
export const mileageSchema = (currentKm: number) =>
  z
    .object({ km: z.string() })
    .superRefine((v, ctx) => {
      if (!v.km) issue(ctx, "km", REQUIRED);
      else if (Number(v.km) < currentKm) issue(ctx, "km", "The mileage can't go down.");
      else if (Number(v.km) > MAX_MILEAGE) issue(ctx, "km", "That mileage looks too high.");
    })
    .transform((v) => Number(v.km));

/** Years the date wheels offer. */
export const SERVICE_YEARS = (() => {
  const year = new Date().getFullYear();
  return { from: year - 30, to: year + 10, now: year };
})();
