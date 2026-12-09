import { vehicleService } from "../cars/vehicleService";
import { createMockHistoryService } from "./mockHistoryService";
import type { HistoryService } from "./types";

/** The backend of Digital history. Replace the mock with a CarCat Business API client implementing HistoryService. */
export const historyService: HistoryService = createMockHistoryService({
  mileageOf: async (id) => (await vehicleService.getVehicle(id))?.mileageKm ?? 0,
  hasDemoHistory: (id) => /^veh-\d{1,2}$/.test(id) && Number(id.slice(4)) % 4 !== 0,
});
