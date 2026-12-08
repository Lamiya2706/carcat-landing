import type { FuelType, VinType } from "../types";

/** Raw values of the Add vehicle form, as typed. */
export type AddVehicleValues = {
  vinType: VinType;
  vin: string;
  make: string;
  model: string;
  plate: string;
  fuel: FuelType | "";
  mileage: string;
  engineCc: string;
  year: string;
  color: string;
  bodyType: string;
};

export type FieldName = Exclude<keyof AddVehicleValues, "vinType">;
export type FieldErrors = Partial<Record<FieldName, string>>;

export const EMPTY_VALUES: AddVehicleValues = {
  vinType: "standard",
  vin: "",
  make: "",
  model: "",
  plate: "",
  fuel: "",
  mileage: "",
  engineCc: "",
  year: "",
  color: "",
  bodyType: "",
};

/** 17 characters, no I, O or Q (ISO 3779). */
const STANDARD_VIN = /^[A-HJ-NPR-Z0-9]{17}$/;
/** Japanese chassis numbers: model code, hyphen, serial, e.g. V46W-0102345. */
const SPECIAL_VIN = /^[A-Z0-9]{2,8}-[0-9]{4,8}$/;
/** Azerbaijani plates: 99-AA-999. */
const PLATE = /^\d{2}-[A-Z]{2}-\d{3}$/;
const MAX_MILEAGE = 2_000_000;
const ENGINE_CC = { min: 500, max: 10_000 };

export const normalizeVin = (input: string) => input.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 17);

/** Keeps letters and digits and puts the hyphens in: "99es002" -> "99-ES-002". */
export function normalizePlate(input: string) {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
  return [raw.slice(0, 2), raw.slice(2, 4), raw.slice(4, 7)].filter(Boolean).join("-");
}

export const digitsOnly = (input: string, max: number) => input.replace(/\D/g, "").slice(0, max);

export const needsEngineSize = (fuel: AddVehicleValues["fuel"]) => fuel !== "electric";

/** Checks every field; messages are English source strings for t(). */
export function validate(v: AddVehicleValues): FieldErrors {
  const errors: FieldErrors = {};
  const required = "This field is required.";

  if (!v.vin) errors.vin = required;
  else if (v.vinType === "standard" && !STANDARD_VIN.test(v.vin)) errors.vin = "A standard VIN has 17 letters and digits, without I, O or Q.";
  else if (v.vinType === "special" && !SPECIAL_VIN.test(v.vin)) errors.vin = "Use the format of the example, e.g. V46W-0102345.";

  if (!v.make) errors.make = required;
  if (!v.model) errors.model = required;

  if (!v.plate) errors.plate = required;
  else if (!PLATE.test(v.plate)) errors.plate = "Use the format 99-AA-999.";

  if (!v.fuel) errors.fuel = required;

  if (!v.mileage) errors.mileage = required;
  else if (Number(v.mileage) > MAX_MILEAGE) errors.mileage = "That mileage looks too high.";

  if (needsEngineSize(v.fuel)) {
    const cc = Number(v.engineCc);
    if (!v.engineCc) errors.engineCc = required;
    else if (cc < ENGINE_CC.min || cc > ENGINE_CC.max) errors.engineCc = "Enter the engine size in cm³, e.g. 1548.";
  }

  if (!v.year) errors.year = required;
  if (!v.color) errors.color = required;
  if (!v.bodyType) errors.bodyType = required;
  return errors;
}
