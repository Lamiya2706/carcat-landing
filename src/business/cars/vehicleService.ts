import { createMockVehicleService } from "./mockVehicleService";
import type { VehicleService } from "./types";

/**
 * The vehicle backend used by the My Cars screens. Replace the mock with the CarCat Business API client
 * (implementing VehicleService) when it is ready. On the test site, add ?demo=empty to the URL to see
 * the empty garage.
 */
const demoEmpty = typeof location !== "undefined" && new URLSearchParams(location.search).get("demo") === "empty";

export const vehicleService: VehicleService = createMockVehicleService({ empty: demoEmpty });
