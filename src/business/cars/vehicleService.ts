import { createApiCatalogService, createApiVehicleService } from "./api/apiServices";
import { createApiScheduleService } from "./api/apiScheduleService";
import type { ScheduleService } from "./schedule/types";
import type { CatalogService, VehicleService } from "./types";

/**
 * The backends used by My Cars, Add vehicle, Vehicle details and Maintenance: the business car API and the
 * business maintenance API (see api/). The mocks in this folder back the unit tests.
 */
export const vehicleService: VehicleService = createApiVehicleService();
export const catalogService: CatalogService = createApiCatalogService();
export const scheduleService: ScheduleService = createApiScheduleService({
  mileageOf: async (id) => (await vehicleService.getVehicle(id))?.mileageKm ?? 0,
});
