import { createApiCatalogService, createApiVehicleService } from "./api/apiServices";
import { createMockScheduleService } from "./schedule/mockScheduleService";
import type { ScheduleService } from "./schedule/types";
import type { CatalogService, VehicleService } from "./types";

/**
 * The backends used by My Cars, Add vehicle and Vehicle details: the business car API (see api/).
 * The service schedule has no API yet and stays a test stand-in. The mocks in this folder back the unit tests.
 */
export const vehicleService: VehicleService = createApiVehicleService();
export const catalogService: CatalogService = createApiCatalogService();
export const scheduleService: ScheduleService = createMockScheduleService({
  mileageOf: async (id) => (await vehicleService.getVehicle(id))?.mileageKm ?? 0,
  hasDemoSchedule: (id) => /^veh-\d{1,2}$/.test(id),
});
