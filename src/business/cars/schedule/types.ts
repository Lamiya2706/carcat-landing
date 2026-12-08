import type { IsoDate } from "../../shared/dates";

/** Service items of a car's schedule, in display order. The oils for the axles appear with the drivetrain. */
export type SchedulePart =
  | "brakePads"
  | "cabinFilter"
  | "engineOil"
  | "fuelFilter"
  | "battery"
  | "transmissionOil"
  | "differentialOil"
  | "transferCaseOil";

export type Drivetrain = "fwd" | "rwd" | "awd";

export type TransmissionType = "at4" | "at6to8" | "cvtDct" | "manual";

/** A service on a day at a mileage. */
export type ServicePoint = { date: IsoDate; km: number };

/**
 * One row of "Car schedule".
 * - not scheduled: `next` is null
 * - never serviced: `next` is set, `last` is null (the service is due now)
 */
export type ScheduleItem = {
  part: SchedulePart;
  last: ServicePoint | null;
  next: ServicePoint | null;
  /** Hidden rows stay in the table, collapsed, with a "Show details" button. */
  hidden: boolean;
  /** Only for transmission oil: the interval depends on the gearbox. */
  transmissionType?: TransmissionType;
};

export type VehicleSchedule = { drivetrain: Drivetrain; items: ScheduleItem[] };

/** "Add schedule": the last service, or null for "Never serviced". The backend works out the next one. */
export type NewSchedule = { last: ServicePoint | null; transmissionType?: TransmissionType };

/** "Edit schedule": both services, as the person set them. */
export type ScheduleChanges = { last: ServicePoint; next: ServicePoint };

/** Everything the Car schedule needs from the backend. Swap the implementation in ../vehicleService.ts. */
export interface ScheduleService {
  getSchedule(vehicleId: string): Promise<VehicleSchedule>;
  addSchedule(vehicleId: string, part: SchedulePart, input: NewSchedule): Promise<VehicleSchedule>;
  editSchedule(vehicleId: string, part: SchedulePart, changes: ScheduleChanges): Promise<VehicleSchedule>;
  /** Clears the item back to "not scheduled". */
  deleteSchedule(vehicleId: string, part: SchedulePart): Promise<VehicleSchedule>;
  setHidden(vehicleId: string, part: SchedulePart, hidden: boolean): Promise<VehicleSchedule>;
  /** Adds or removes the differential and transfer case oil services. */
  setDrivetrain(vehicleId: string, drivetrain: Drivetrain): Promise<VehicleSchedule>;
}
