import { ApiError } from "../../api/http";
import type { NewVehicle, SaveVehicleResult, Vehicle, VinDetails } from "../types";
import type { ApiCar, ApiCarInput, ApiVinCheck } from "./carApi";

/** "90 AB 123" (API) -> "90-AB-123" (panel). */
export const plateFromApi = (plate: string | null | undefined) => (plate ?? "").trim().replace(/\s+/g, "-");
/** "90-AB-123" (panel) -> "90AB123" (API stores it as sent). */
export const plateToApi = (plate: string) => plate.replace(/[\s-]/g, "");

const orUndefined = <T>(value: T | null | undefined) => value ?? undefined;
/** The API sends "" for a blank transmission. */
const text = (value: string | null | undefined) => (value?.trim() ? value.trim() : undefined);

export function carToVehicle(car: ApiCar): Vehicle {
  return {
    id: String(car.carId),
    make: car.brand ?? "",
    model: car.model ?? "",
    year: car.modelYear ?? 0,
    bodyType: car.bodyType ?? "",
    plate: plateFromApi(car.plateNumber),
    engineType: car.engineType ?? "",
    engineTypeId: orUndefined(car.engineTypeId),
    engineCc: car.engineVolume || undefined,
    vin: car.vin,
    // the API has no VIN type; a hyphen only appears in special (JDM) chassis numbers
    vinType: car.vin.includes("-") ? "special" : "standard",
    mileageKm: car.mileage ?? 0,
    color: text(car.color),
    colorId: orUndefined(car.colorId),
    transmission: text(car.transmissionType),
    vinProvidedFields: orUndefined(car.vinProvidedFields),
  };
}

/** Body for add and edit details. */
export function vehicleToApi(v: NewVehicle, current?: Vehicle): ApiCarInput {
  return {
    vin: v.vin.trim(),
    plateNumber: plateToApi(v.plate),
    brand: v.make,
    model: v.model,
    modelYear: v.year,
    colorId: v.colorId,
    engineTypeId: v.engineTypeId,
    engineVolume: v.engineCc,
    // not on the form: keep what the car has (edit ignores a missing value anyway)
    transmissionType: current?.transmission,
    bodyType: v.bodyType,
    mileage: v.mileageKm,
    vinProvidedFields: v.vinProvidedFields?.length ? v.vinProvidedFields : undefined,
  };
}

export function vinDetailsFromApi(check: ApiVinCheck): VinDetails {
  return {
    make: text(check.brand),
    model: text(check.model),
    year: orUndefined(check.modelYear),
    bodyType: text(check.bodyType),
    engineType: text(check.engineType),
    engineCc: check.engineVolume || undefined,
    transmission: text(check.transmissionType),
    plate: check.plateNumber ? plateFromApi(check.plateNumber) : undefined,
    mileageKm: check.mileage || undefined,
    colorId: check.colorId || undefined,
    vinProvidedFields: check.vinProvidedFields ?? [],
  };
}

/** The API's 409 messages in az / en / ru: which one names the VIN and which the plate. */
const VIN_TAKEN = ["Bu vin kod ilə avtomobil mövcuddur", "A car with this VIN code already exists", "Автомобиль с таким VIN-кодом уже существует"];
const PLATE_TAKEN = ["Bu qeydiyyat nişanı mövcuddur", "This registration plate already exists", "Этот регистрационный знак уже существует"];

/**
 * A rejected add / edit as the form shows it. Service messages already come in the panel's language
 * (Accept-Language), so they are shown as they are; validation and unexpected errors get our own text.
 */
export function saveFailure(error: unknown): Extract<SaveVehicleResult, { ok: false }> {
  if (!(error instanceof ApiError)) throw error;
  const message = error.message;
  if (error.status === 409) {
    if (PLATE_TAKEN.includes(message)) return { ok: false, error: message, field: "plate" };
    if (VIN_TAKEN.includes(message)) return { ok: false, error: message, field: "vin" };
    return { ok: false, error: message };
  }
  if (error.status === 404) return { ok: false, error: message };
  if (error.status === 400) return { ok: false, error: "Some details are not valid. Check them and try again." };
  throw error;
}
