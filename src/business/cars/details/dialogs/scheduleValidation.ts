import { todayIso, type IsoDate } from "../../../shared/dates";

/** Checks shared by Add schedule and Edit schedule. Messages are English source strings for t(). */
export type ServiceErrors = Partial<Record<"lastDate" | "lastKm" | "nextDate" | "nextKm" | "transmission", string>>;

const REQUIRED = "This field is required.";

export function checkLastService(date: IsoDate | "", km: string, mileageKm: number): ServiceErrors {
  const errors: ServiceErrors = {};
  if (!date) errors.lastDate = REQUIRED;
  else if (date > todayIso()) errors.lastDate = "The last service can't be in the future.";
  if (!km) errors.lastKm = REQUIRED;
  else if (Number(km) > mileageKm) errors.lastKm = "This is more than the car's current mileage.";
  return errors;
}

export function checkNextService(lastDate: IsoDate | "", lastKm: string, date: IsoDate | "", km: string): ServiceErrors {
  const errors: ServiceErrors = {};
  if (!date) errors.nextDate = REQUIRED;
  else if (lastDate && date <= lastDate) errors.nextDate = "The next service must come after the last one.";
  if (!km) errors.nextKm = REQUIRED;
  else if (lastKm && Number(km) <= Number(lastKm)) errors.nextKm = "The next service must come after the last one.";
  return errors;
}

/** Years the date wheels offer. */
export const SERVICE_YEARS = (() => {
  const year = new Date().getFullYear();
  return { from: year - 30, to: year + 10 };
})();
