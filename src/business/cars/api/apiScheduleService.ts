import { authorized, currentLang } from "../../api/authorized";
import { businessCarFiles, businessCarHttp } from "../../api/client";
import { addMonths, todayIso } from "../../shared/dates";
import { hiddenItems, setItemHidden } from "../schedule/hiddenItems";
import type { ScheduleItem, ScheduleService, VehicleSchedule } from "../schedule/types";
import { createMaintenanceApi, type ApiCarMaintenance, type ApiMaintenanceEdit, type MaintenanceApi } from "./maintenanceApi";
import { lineToItem } from "./maintenanceMapping";

type Deps = {
  /** Current mileage of a car, for "Never serviced" (due now, at today's mileage). */
  mileageOf: (vehicleId: string) => Promise<number>;
};

/**
 * The Car schedule on the business maintenance API. Schedules are read in English so their dates
 * ("01 Jun, 2026") can be read back; names come in all three languages anyway. Edits are sent in the
 * panel's language, so the backend's error messages (e.g. a partner's locked service) read right.
 */
export function createApiScheduleService({ mileageOf }: Deps, api: MaintenanceApi = createMaintenanceApi(businessCarHttp, businessCarFiles)): ScheduleService {
  // the last schedule seen per car: Add schedule needs the line's interval, Hide needs no request
  const seen = new Map<string, VehicleSchedule>();

  const toSchedule = (vehicleId: string, answer: ApiCarMaintenance): VehicleSchedule => {
    const hidden = hiddenItems(vehicleId);
    const schedule = { items: (answer.responseList ?? []).map((line) => lineToItem(line, hidden.has(String(line.percentageId)))) };
    seen.set(vehicleId, schedule);
    return schedule;
  };

  const getSchedule = (vehicleId: string) =>
    authorized(async (auth) => toSchedule(vehicleId, await api.carMaintenance(Number(vehicleId), { ...auth, lang: "en" })));

  const itemOf = async (vehicleId: string, itemId: string): Promise<ScheduleItem | undefined> =>
    (seen.get(vehicleId) ?? (await getSchedule(vehicleId))).items.find((i) => i.id === itemId);

  const edit = async (vehicleId: string, itemId: string, body: ApiMaintenanceEdit) => {
    await authorized((auth) => api.editLine(Number(vehicleId), Number(itemId), body, { ...auth, lang: currentLang() }));
    // the answer is the one line, in the panel's language: read the whole schedule again
    return getSchedule(vehicleId);
  };

  return {
    getSchedule,

    recalculate: (vehicleId) => authorized(async (auth) => toSchedule(vehicleId, await api.calculate(Number(vehicleId), { ...auth, lang: "en" }))),

    async addSchedule(vehicleId, itemId, { last }) {
      const item = await itemOf(vehicleId, itemId);
      if (!last) return edit(vehicleId, itemId, { nextServiceDate: todayIso(), nextServiceKm: await mileageOf(vehicleId) });
      const body: ApiMaintenanceEdit = { lastServiceDate: last.date ?? undefined, lastServiceKm: last.km };
      if (item?.interval) {
        body.nextServiceKm = last.km + item.interval.km;
        if (last.date && item.interval.months) body.nextServiceDate = addMonths(last.date, item.interval.months);
      }
      return edit(vehicleId, itemId, body);
    },

    async editSchedule(vehicleId, itemId, { last, next }) {
      const item = await itemOf(vehicleId, itemId);
      const body: ApiMaintenanceEdit = { nextServiceDate: next.date ?? undefined, nextServiceKm: next.km };
      // a partner's last service can't be changed: the backend refuses the whole edit if it is sent
      if (!item?.lastFromPartner) Object.assign(body, { lastServiceDate: last.date ?? undefined, lastServiceKm: last.km });
      return edit(vehicleId, itemId, body);
    },

    async setHidden(vehicleId, itemId, hidden) {
      setItemHidden(vehicleId, itemId, hidden);
      const schedule = seen.get(vehicleId) ?? (await getSchedule(vehicleId));
      const updated = { items: schedule.items.map((i) => (i.id === itemId ? { ...i, hidden } : i)) };
      seen.set(vehicleId, updated);
      return updated;
    },
  };
}
