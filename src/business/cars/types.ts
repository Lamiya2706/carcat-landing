export type FuelType = "petrol" | "diesel" | "hybrid" | "electric" | "gas";

/** Parts whose wear is tracked in the My Cars table, in display order. */
export type MaintenancePart = "brakePads" | "battery" | "sparkPlugs";

export type MaintenanceStatus = {
  part: MaintenancePart;
  /** 0 = new, 1 = fully worn and due for replacement. */
  wear: number;
};

export type VinType = "standard" | "special";

/** Achievement emblem a service center gave the car (Figma: Service Achievement Badge). */
export type ServiceBadge = { name: string; imageUrl: string };

/** Person who currently drives the car. */
export type Driver = { name: string; avatarUrl?: string };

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
  vinType?: VinType;
  mileageKm: number;
  /** Colour name, e.g. "Black". */
  color?: string;
  imageUrl?: string;
  /** Service achievement badges, newest first; the first one is shown on the car photo. */
  serviceBadges?: ServiceBadge[];
  driver?: Driver;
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

/** What the Add vehicle and Update details forms send. */
export type NewVehicle = Omit<Vehicle, "id" | "imageUrl" | "serviceBadges" | "driver" | "maintenance">;

/** Result of adding or updating a car; `field` names the input a rejection is about. */
export type SaveVehicleResult = { ok: true; vehicle: Vehicle } | { ok: false; error: string; field?: keyof NewVehicle };
export type AddVehicleResult = SaveVehicleResult;

/** Everything the My Cars and Vehicle details screens need from the backend. Swap the implementation in vehicleService.ts. */
export interface VehicleService {
  listVehicles(query: VehicleQuery): Promise<VehiclePage>;
  /** null when the car does not exist (or is not this company's). */
  getVehicle(id: string): Promise<Vehicle | null>;
  addVehicle(vehicle: NewVehicle): Promise<SaveVehicleResult>;
  updateVehicle(id: string, changes: NewVehicle): Promise<SaveVehicleResult>;
  updateMileage(id: string, mileageKm: number): Promise<Vehicle>;
  deleteVehicle(id: string): Promise<void>;
}

/** Choices for the Add vehicle form. Makes and models will come from the backend. */
export interface CatalogService {
  listMakes(): Promise<string[]>;
  listModels(make: string): Promise<string[]>;
}
