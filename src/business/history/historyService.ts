import { vehicleService } from "../cars/vehicleService";
import { createMockHistoryService } from "./mockHistoryService";
import type { HistoryService } from "./types";

/**
 * The backend of Digital history. Replace the mock with a CarCat Business API client implementing HistoryService.
 * Until then every car (demo or real) whose number isn't a multiple of 4 shows demo visits, so the screen can be tried.
 */
export const historyService: HistoryService = createMockHistoryService({
  mileageOf: async (id) => (await vehicleService.getVehicle(id))?.mileageKm ?? 0,
  hasDemoHistory: (id) => {
    const n = Number(/(\d+)$/.exec(id)?.[1]);
    return Number.isSafeInteger(n) && n % 4 !== 0;
  },
});
