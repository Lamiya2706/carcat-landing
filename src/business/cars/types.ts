export type VinType = "standard" | "special";

/** Achievement emblem a service center gave the car (Figma: Service Achievement Badge). */
export type ServiceBadge = { name: string; imageUrl: string };

/** Person who currently drives the car. */
export type Driver = { name: string; avatarUrl?: string };

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  /** 0 when unknown. */
  year: number;
  bodyType: string;
  /** Shown as 99-AA-999. */
  plate: string;
  /** Engine type name in the current language, e.g. "Petrol". */
  engineType: string;
  engineTypeId?: number;
  /** Engine size in cm³; absent when unknown (and for electric cars). */
  engineCc?: number;
  vin: string;
  vinType?: VinType;
  mileageKm: number;
  /** Colour name in the current language, e.g. "Black". */
  color?: string;
  colorId?: number;
  transmission?: string;
  /** Fields the VIN decoder filled in when the car was added. */
  vinProvidedFields?: string[];
  imageUrl?: string;
  /** Service achievement badges, newest first; the first one is shown on the car photo. */
  serviceBadges?: ServiceBadge[];
  driver?: Driver;
};

export type MileageSort = "mileageAsc" | "mileageDesc";

/** Sorts cars by mileage (a copy); `undefined` keeps their order. */
export const sortByMileage = <T extends { mileageKm: number }>(cars: T[], sort?: MileageSort): T[] =>
  sort ? [...cars].sort((a, b) => (sort === "mileageAsc" ? a.mileageKm - b.mileageKm : b.mileageKm - a.mileageKm)) : cars;

export type VehicleQuery = {
  /** Matches make, model or plate, case-insensitively. */
  search: string;
  /** 1-based. */
  page: number;
  /** By mileage; left out, the saved (dragged) order. */
  sort?: MileageSort;
  pageSize: number;
};

export type VehiclePage = { items: Vehicle[]; total: number };

/** What the Add vehicle and Update details forms send. */
export type NewVehicle = {
  vin: string;
  vinType: VinType;
  make: string;
  model: string;
  plate: string;
  engineTypeId: number;
  engineCc?: number;
  mileageKm: number;
  year: number;
  colorId: number;
  bodyType: string;
  /** From the VIN check, sent back on add. */
  vinProvidedFields?: string[];
};

/** Result of adding or updating a car; `field` names the input a rejection is about. */
export type SaveVehicleResult = { ok: true; vehicle: Vehicle } | { ok: false; error: string; field?: keyof NewVehicle };
export type AddVehicleResult = SaveVehicleResult;

/** What the VIN decoder (or an existing car row) knows about a VIN, before the car is added. */
export type VinDetails = {
  make?: string;
  model?: string;
  year?: number;
  bodyType?: string;
  /** Engine type name, matched against the engine type list. */
  engineType?: string;
  engineCc?: number;
  transmission?: string;
  /** Known when the car is already in CarCat's database: shown as 99-AA-999. */
  plate?: string;
  mileageKm?: number;
  colorId?: number;
  vinProvidedFields: string[];
};

/** ok: false when the VIN is already in a business garage. */
export type VinCheckResult = { ok: true; details: VinDetails } | { ok: false; error: string };

/** Everything the My Cars and Vehicle details screens need from the backend. */
export interface VehicleService {
  listVehicles(query: VehicleQuery): Promise<VehiclePage>;
  /** null when the car does not exist (or is not this company's). */
  getVehicle(id: string): Promise<Vehicle | null>;
  /** Moves a car to where another one is in the My Cars order. */
  moveVehicle(id: string, toId: string): Promise<void>;
  /** Looks a VIN up before adding the car. */
  checkVin(vin: string): Promise<VinCheckResult>;
  addVehicle(vehicle: NewVehicle): Promise<SaveVehicleResult>;
  updateVehicle(id: string, changes: NewVehicle): Promise<SaveVehicleResult>;
  updateMileage(id: string, mileageKm: number): Promise<Vehicle>;
  /** Removes the car from this company's garage. */
  deleteVehicle(id: string): Promise<void>;
  /** The car's photo (AI made), or null when it has none yet. */
  getPhoto(id: string): Promise<Blob | null>;
  /** Asks for a new AI photo of the car; it is ready a little later. */
  generatePhoto(id: string): Promise<PhotoRequest>;
}

/** Answer to "generate a photo": the backend's message, and how long until another one can be asked for. */
export type PhotoRequest = { message: string; remainingSeconds?: number };

/** An entry of a catalogue list: id to send, name to show (in the current language). */
export type CatalogItem = { id: number; name: string };
export type ColorItem = CatalogItem & { hex?: string };

/** Choices of the Add vehicle and Update details forms. */
export interface CatalogService {
  listMakes(): Promise<string[]>;
  listModels(make: string): Promise<string[]>;
  listEngineTypes(): Promise<CatalogItem[]>;
  listColors(): Promise<ColorItem[]>;
  listBodyTypes(): Promise<string[]>;
  /** Newest first. */
  listYears(): Promise<number[]>;
}
