import type { ApiLang } from "../../api/http";
import type { IsoDate } from "../../shared/dates";

/** A service at a mileage, on a day. Some services are due by distance only: their date is null. */
export type ServicePoint = { date: IsoDate | null; km: number };

/**
 * One row of "Car schedule", as the backend's maintenance schedule lists it.
 * - not scheduled: `next` is null
 * - never serviced: `next` is set, `last` is null (the service is due now)
 */
export type ScheduleItem = {
  /** The backend's id of the line (percentageId). */
  id: string;
  /** The service's name in each language the backend sends. */
  name: Record<ApiLang, string>;
  last: ServicePoint | null;
  next: ServicePoint | null;
  /** How often the service is due, when the backend says; months is null for a distance-only service. */
  interval: { km: number; months: number | null } | null;
  /** Share of the interval used up (0–1) as the backend works it out; null to work it out here. */
  used: number | null;
  /** The backend allows editing this line. */
  editable: boolean;
  /** The last service was entered by a partner (service centre): its date and mileage can't be changed. */
  lastFromPartner: boolean;
  /** Hidden rows stay in the table, collapsed, with a "Show details" button. Kept in this browser. */
  hidden: boolean;
};

export type VehicleSchedule = { items: ScheduleItem[] };

/** "Add schedule": the last service, or null for "Never serviced". The next one follows from the interval. */
export type NewSchedule = { last: ServicePoint | null };

/** "Edit schedule": both services, as the person set them. */
export type ScheduleChanges = { last: ServicePoint; next: ServicePoint };

/** Everything the Car schedule needs from the backend. Swap the implementation in ../vehicleService.ts. */
export interface ScheduleService {
  getSchedule(vehicleId: string): Promise<VehicleSchedule>;
  /** Works the schedule out again from the car's details and mileage, and saves it. */
  recalculate(vehicleId: string): Promise<VehicleSchedule>;
  addSchedule(vehicleId: string, itemId: string, input: NewSchedule): Promise<VehicleSchedule>;
  editSchedule(vehicleId: string, itemId: string, changes: ScheduleChanges): Promise<VehicleSchedule>;
  setHidden(vehicleId: string, itemId: string, hidden: boolean): Promise<VehicleSchedule>;
}

/** The service's name in the panel's language. */
export const itemName = (item: Pick<ScheduleItem, "name">, lang: string) => item.name[lang as ApiLang] || item.name.en || item.name.az;
