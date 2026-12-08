import { mockCatalogService } from "./mockCatalogService";
import { createMockVehicleService } from "./mockVehicleService";
import type { CatalogService, VehicleService } from "./types";

/**
 * The backends used by the My Cars screens. Replace the mocks with CarCat Business API clients
 * (implementing VehicleService and CatalogService) when they are ready. On the test site, add
 * ?demo=empty to the URL to start with an empty garage.
 */
const demoEmpty = typeof location !== "undefined" && new URLSearchParams(location.search).get("demo") === "empty";

export const vehicleService: VehicleService = createMockVehicleService({ empty: demoEmpty });
export const catalogService: CatalogService = mockCatalogService;
