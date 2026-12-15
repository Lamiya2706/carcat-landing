import type { IsoDate } from "../../shared/dates";
import type { ScheduleItem, ServicePoint } from "../schedule/types";
import type { ApiMaintenanceLine } from "./maintenanceApi";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Reads a date the maintenance API sends. Answers asked for in English use "01 Jun, 2026"; ISO
 * ("2026-06-01") and "01.06.2026" are read too. Anything else is null.
 */
export function parseApiDate(text: string | null | undefined): IsoDate | null {
  if (!text) return null;
  const s = text.trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if (m) return `${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
  m = /^(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*,?\s+(\d{4})$/.exec(s);
  if (m) {
    const month = MONTHS.indexOf(m[2].toLowerCase());
    if (month >= 0) return `${m[3]}-${pad(month + 1)}-${pad(Number(m[1]))}`;
  }
  return null;
}

/** A service needs its mileage; the date may be missing (services due by distance only). */
function point(km: number | null | undefined, date: string | null | undefined): ServicePoint | null {
  return km == null ? null : { date: parseApiDate(date), km };
}

const share = (percent: number | null | undefined) => (percent == null ? null : Math.min(1, Math.max(0, percent / 100)));

/** A maintenance line as a row of the Car schedule. */
export function lineToItem(line: ApiMaintenanceLine, hidden = false): ScheduleItem {
  const fallback = line.serviceName ?? "";
  const byKm = share(line.kmPercentage);
  const byTime = share(line.monthPercentage);
  return {
    id: String(line.percentageId),
    name: { az: line.serviceNameAz || fallback, en: line.serviceNameEn || fallback, ru: line.serviceNameRu || fallback },
    last: point(line.lastServiceKm, line.lastServiceDate),
    next: point(line.nextServiceKm, line.nextServiceDate),
    interval: line.intervalKm ? { km: line.intervalKm, months: line.intervalMonth || null } : null,
    // whichever runs out first, distance or time
    used: byKm === null && byTime === null ? null : Math.max(byKm ?? 0, byTime ?? 0),
    editable: line.editable ?? true,
    lastFromPartner: line.status === "EDITED_BY_PARTNER",
    hidden,
  };
}
