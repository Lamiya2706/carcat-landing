export type FuelType = "petrol" | "diesel" | "hybrid" | "electric" | "gas";

/** Parts whose wear is tracked in the My Cars table, in display order. */
export type MaintenancePart = "brakePads" | "battery" | "sparkPlugs";

export type MaintenanceStatus = {
  part: MaintenancePart;
  /** 0 = new, 1 = fully worn and due for replacement. */
  wear: number;
};

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  bodyType: string;
  plate: string;
  fuel: FuelType;
  /** Engine size in litres; absent for electric cars. */
  engineLitres?: number;
  vin: string;
  mileageKm: number;
  imageUrl?: string;
  maintenance: MaintenanceStatus[];
};

export type VehicleQuery = {
  /** Matches make, model or plate, case-insensitively. */
  search: string;
  /** 1-based. */
  page: number;
  pageSize: number;
};

export type VehiclePage = { items: Vehicle[]; total: number };

/** Everything the My Cars screens need from the backend. Swap the implementation in vehicleService.ts. */
export interface VehicleService {
  listVehicles(query: VehicleQuery): Promise<VehiclePage>;
}
