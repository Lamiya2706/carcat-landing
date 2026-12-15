import { addDays, addMonths, todayIso } from "../../shared/dates";
import { delay } from "../../shared/delay";
import { readStored, writeStored } from "../../shared/sessionStore";
import type { ScheduleItem, ScheduleService, VehicleSchedule } from "./types";

/** The services of the stand-in schedule, with plausible intervals. The real ones come from the backend. */
const SERVICES = [
  { id: "brakePads", en: "Brake pads", az: "Əyləc bəndləri", km: 17_000, months: 13 },
  { id: "cabinFilter", en: "Cabin filter", az: "Salon filtri", km: 15_000, months: 12 },
  { id: "engineOil", en: "Engine oil", az: "Mühərrik yağı", km: 10_000, months: 6 },
  { id: "fuelFilter", en: "Fuel filter", az: "Yanacaq filtri", km: 30_000, months: 24 },
  { id: "battery", en: "Battery", az: "Akkumulyator", km: 60_000, months: 48 },
  { id: "transmissionOil", en: "Transmission oil", az: "Transmissiya yağı", km: 60_000, months: 48 },
] as const;

type Service = (typeof SERVICES)[number];

const unscheduled = (s: Service): ScheduleItem => ({
  id: s.id,
  name: { en: s.en, az: s.az, ru: s.en },
  last: null,
  next: null,
  interval: { km: s.km, months: s.months },
  used: null,
  editable: true,
  lastFromPartner: false,
  hidden: false,
});

/** A schedule like the Figma one (three services in different states, battery hidden), relative to today. */
function demoSchedule(mileageKm: number): VehicleSchedule {
  const today = todayIso();
  const done = (s: Service, kmAgo: number, daysAgo: number, hidden = false): ScheduleItem => {
    const last = { km: Math.max(0, mileageKm - kmAgo), date: addDays(today, -daysAgo) };
    return { ...unscheduled(s), last, next: { km: last.km + s.km, date: addMonths(last.date, s.months) }, hidden };
  };
  const [brakes, cabin, oil, fuel, battery, gearbox] = SERVICES;
  return {
    items: [done(brakes, 4_250, 70), done(cabin, 5_600, 208), done(oil, 9_600, 120), unscheduled(fuel), done(battery, 20_000, 400, true), unscheduled(gearbox)],
  };
}

const emptySchedule = (): VehicleSchedule => ({ items: SERVICES.map(unscheduled) });

type Deps = {
  /** Current mileage of a car, for "Never serviced" (due now, at today's mileage). */
  mileageOf: (vehicleId: string) => Promise<number>;
  /** Cars that start with the demo schedule; new cars start empty. */
  hasDemoSchedule: (vehicleId: string) => boolean;
};

const STORE_KEY = "ccb-schedules";

/** TEST stand-in for the maintenance API; keeps schedules in sessionStorage. */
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

  async function updateItem(vehicleId: string, itemId: string, change: (item: ScheduleItem) => ScheduleItem) {
    const schedule = await load(vehicleId);
    return save(vehicleId, { items: schedule.items.map((item) => (item.id === itemId ? change(item) : item)) });
  }

  return {
    async getSchedule(vehicleId) {
      await delay(300);
      return load(vehicleId);
    },

    async recalculate(vehicleId) {
      await delay(400);
      return load(vehicleId);
    },

    async addSchedule(vehicleId, itemId, { last }) {
      await delay(400);
      const mileage = await mileageOf(vehicleId);
      return updateItem(vehicleId, itemId, (item) => {
        const interval = item.interval ?? { km: 10_000, months: 12 };
        const next = last
          ? { km: last.km + interval.km, date: last.date && interval.months ? addMonths(last.date, interval.months) : null }
          : { km: mileage, date: todayIso() };
        return { ...item, last, next };
      });
    },

    async editSchedule(vehicleId, itemId, { last, next }) {
      await delay(400);
      return updateItem(vehicleId, itemId, (item) => ({ ...item, last: item.lastFromPartner ? item.last : last, next }));
    },

    async setHidden(vehicleId, itemId, hidden) {
      await delay(200);
      return updateItem(vehicleId, itemId, (item) => ({ ...item, hidden }));
    },
  };
}
