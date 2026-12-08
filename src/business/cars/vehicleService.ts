import { mockCatalogService } from "./mockCatalogService";
import { createMockVehicleService } from "./mockVehicleService";
import { createMockScheduleService } from "./schedule/mockScheduleService";
import type { ScheduleService } from "./schedule/types";
import type { CatalogService, VehicleService } from "./types";

/**
 * The backends used by the My Cars and Vehicle details screens. Replace the mocks with CarCat Business
 * API clients (implementing VehicleService, ScheduleService and CatalogService) when they are ready.
 * On the test site, add ?demo=empty to the URL to start with an empty garage.
 */
const demoEmpty = typeof location !== "undefined" && new URLSearchParams(location.search).get("demo") === "empty";

export const vehicleService: VehicleService = createMockVehicleService({ empty: demoEmpty });
export const catalogService: CatalogService = mockCatalogService;
export const scheduleService: ScheduleService = createMockScheduleService({
  mileageOf: async (id) => (await vehicleService.getVehicle(id))?.mileageKm ?? 0,
  hasDemoSchedule: (id) => /^veh-\d{1,2}$/.test(id),
});
