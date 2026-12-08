import { addDays, addMonths, todayIso } from "../../shared/dates";
import { delay } from "../../shared/delay";
import { readStored, writeStored } from "../../shared/sessionStore";
import type { Drivetrain, ScheduleItem, SchedulePart, ScheduleService, TransmissionType, VehicleSchedule } from "./types";

/**
 * Service intervals the mock uses for "Add schedule". The real ones come from the backend
 * (they depend on the make, model and engine); these are only plausible defaults.
 */
const INTERVALS: Record<SchedulePart, { km: number; months: number }> = {
  brakePads: { km: 17_000, months: 13 },
  cabinFilter: { km: 15_000, months: 12 },
  engineOil: { km: 10_000, months: 6 },
  fuelFilter: { km: 30_000, months: 24 },
  battery: { km: 60_000, months: 48 },
  transmissionOil: { km: 60_000, months: 48 },
  differentialOil: { km: 50_000, months: 36 },
  transferCaseOil: { km: 50_000, months: 36 },
};

const TRANSMISSION_INTERVALS: Record<TransmissionType, { km: number; months: number }> = {
  at4: { km: 40_000, months: 24 },
  at6to8: { km: 60_000, months: 48 },
  cvtDct: { km: 45_000, months: 36 },
  manual: { km: 80_000, months: 48 },
};

const BASE_PARTS: SchedulePart[] = ["brakePads", "cabinFilter", "engineOil", "fuelFilter", "battery", "transmissionOil"];
const AXLE_PARTS: Record<Drivetrain, SchedulePart[]> = {
  fwd: [],
  rwd: ["differentialOil"],
  awd: ["differentialOil", "transferCaseOil"],
};

const unscheduled = (part: SchedulePart): ScheduleItem => ({ part, last: null, next: null, hidden: false });

/** A schedule like the Figma one (three services in different states, battery hidden), relative to today. */
function demoSchedule(mileageKm: number): VehicleSchedule {
  const today = todayIso();
  const done = (part: SchedulePart, kmAgo: number, daysAgo: number, hidden = false): ScheduleItem => {
    const last = { km: Math.max(0, mileageKm - kmAgo), date: addDays(today, -daysAgo) };
    const { km, months } = INTERVALS[part];
    return { part, last, next: { km: last.km + km, date: addMonths(last.date, months) }, hidden };
  };
  return {
    drivetrain: "fwd",
    items: [
      done("brakePads", 4_250, 70),
      done("cabinFilter", 5_600, 208),
      done("engineOil", 9_600, 120),
      unscheduled("fuelFilter"),
      done("battery", 20_000, 400, true),
      unscheduled("transmissionOil"),
    ],
  };
}

const emptySchedule = (): VehicleSchedule => ({ drivetrain: "fwd", items: BASE_PARTS.map(unscheduled) });

type Deps = {
  /** Current mileage of a car, for "Never serviced" (due now, at today's mileage). */
  mileageOf: (vehicleId: string) => Promise<number>;
  /** Cars that start with the demo schedule; new cars start empty. */
  hasDemoSchedule: (vehicleId: string) => boolean;
};

const STORE_KEY = "ccb-schedules";

/** TEST stand-in for the schedule API; keeps schedules in sessionStorage. */
export function createMockScheduleService({ mileageOf, hasDemoSchedule }: Deps): ScheduleService {
  const store: Record<string, VehicleSchedule> = readStored(STORE_KEY) ?? {};

  async function load(vehicleId: string): Promise<VehicleSchedule> {
    if (!store[vehicleId]) {
      store[vehicleId] = hasDemoSchedule(vehicleId) ? demoSchedule(await mileageOf(vehicleId)) : emptySchedule();
    }
    return store[vehicleId];
  }

  function save(vehicleId: string, schedule: VehicleSchedule) {
    store[vehicleId] = schedule;
    writeStored(STORE_KEY, store);
    return schedule;
  }

  async function updateItem(vehicleId: string, part: SchedulePart, change: (item: ScheduleItem) => ScheduleItem) {
    const schedule = await load(vehicleId);
    return save(vehicleId, { ...schedule, items: schedule.items.map((item) => (item.part === part ? change(item) : item)) });
  }

  return {
    async getSchedule(vehicleId) {
      await delay(300);
      return load(vehicleId);
    },

    async addSchedule(vehicleId, part, { last, transmissionType }) {
      await delay(400);
      const interval = part === "transmissionOil" && transmissionType ? TRANSMISSION_INTERVALS[transmissionType] : INTERVALS[part];
      const next = last
        ? { km: last.km + interval.km, date: addMonths(last.date, interval.months) }
        : { km: await mileageOf(vehicleId), date: todayIso() };
      return updateItem(vehicleId, part, (item) => ({ ...item, last, next, transmissionType }));
    },

    async editSchedule(vehicleId, part, { last, next }) {
      await delay(400);
      return updateItem(vehicleId, part, (item) => ({ ...item, last, next }));
    },

    async deleteSchedule(vehicleId, part) {
      await delay(300);
      return updateItem(vehicleId, part, (item) => ({ ...unscheduled(part), hidden: item.hidden }));
    },

    async setHidden(vehicleId, part, hidden) {
      await delay(200);
      return updateItem(vehicleId, part, (item) => ({ ...item, hidden }));
    },

    async setDrivetrain(vehicleId, drivetrain) {
      await delay(400);
      const schedule = await load(vehicleId);
      const wanted = [...BASE_PARTS, ...AXLE_PARTS[drivetrain]];
      const items = wanted.map((part) => schedule.items.find((i) => i.part === part) ?? unscheduled(part));
      return save(vehicleId, { drivetrain, items });
    },
  };
}
