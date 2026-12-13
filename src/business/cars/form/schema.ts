import { z } from "zod";
import type { NewVehicle, Vehicle } from "../types";

/**
 * Rules of the Add vehicle and Update details forms, as one Zod schema.
 * Messages are English source strings, translated with t() where they are shown.
 */
export const REQUIRED = "This field is required.";

/** 17 characters, no I, O or Q (ISO 3779). */
export const STANDARD_VIN = /^[A-HJ-NPR-Z0-9]{17}$/;
/** Japanese chassis numbers: model code, hyphen, serial, e.g. V46W-0102345. */
export const SPECIAL_VIN = /^[A-Z0-9]{2,8}-[0-9]{4,8}$/;
/** Azerbaijani plates: 99-AA-999. */
export const PLATE = /^\d{2}-[A-Z]{2}-\d{3}$/;
export const MAX_MILEAGE = 2_000_000;
const ENGINE_CC = { min: 500, max: 10_000 };

export const normalizeVin = (input: string) => input.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 17);

/** Keeps letters and digits and puts the hyphens in: "99es002" -> "99-ES-002". */
export function normalizePlate(input: string) {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
  return [raw.slice(0, 2), raw.slice(2, 4), raw.slice(4, 7)].filter(Boolean).join("-");
}

export const digitsOnly = (input: string, max: number) => input.replace(/\D/g, "").slice(0, max);

const required = z.string().trim().min(1, REQUIRED);
/** Runs even when other fields are invalid, so every error shows after one submit. */
const always = { when: () => true };

/** The form's raw values (strings, as typed) in, the API's NewVehicle out. */
export const vehicleFormSchema = z
  .object({
    vinType: z.enum(["standard", "special"]),
    vin: required,
    make: required,
    model: required,
    plate: required.regex(PLATE, "Use the format 99-AA-999."),
    /** Engine type id from the catalogue. */
    engineType: required,
    mileage: required.refine((v) => Number(v) <= MAX_MILEAGE, "That mileage looks too high."),
    /** Optional (electric cars have none). */
    engineCc: z.string(),
    year: required,
    /** Colour id from the catalogue. */
    color: required,
    bodyType: required,
    /** What the VIN check filled in; sent back on add. */
    vinProvidedFields: z.array(z.string()).optional(),
  })
  .refine((v) => !v.vin || v.vinType !== "standard" || STANDARD_VIN.test(v.vin), {
    path: ["vin"],
    message: "A standard VIN has 17 letters and digits, without I, O or Q.",
    ...always,
  })
  .refine((v) => !v.vin || v.vinType !== "special" || SPECIAL_VIN.test(v.vin), {
    path: ["vin"],
    message: "Use the format of the example, e.g. V46W-0102345.",
    ...always,
  })
  .refine(
    (v) => v.engineCc === "" || (Number(v.engineCc) >= ENGINE_CC.min && Number(v.engineCc) <= ENGINE_CC.max),
    { path: ["engineCc"], message: "Enter the engine size in cm³, e.g. 1548.", ...always },
  )
  .transform(
    (v): NewVehicle => ({
      vin: v.vin,
      vinType: v.vinType,
      make: v.make,
      model: v.model,
      plate: v.plate,
      engineTypeId: Number(v.engineType),
      mileageKm: Number(v.mileage),
      engineCc: v.engineCc ? Number(v.engineCc) : undefined,
      year: Number(v.year),
      colorId: Number(v.color),
      bodyType: v.bodyType,
      vinProvidedFields: v.vinProvidedFields,
    }),
  );

export type VehicleFormValues = z.input<typeof vehicleFormSchema>;
export type FieldName = Exclude<keyof VehicleFormValues, "vinType" | "vinProvidedFields">;

export const EMPTY_VALUES: VehicleFormValues = {
  vinType: "standard",
  vin: "",
  make: "",
  model: "",
  plate: "",
  engineType: "",
  mileage: "",
  engineCc: "",
  year: "",
  color: "",
  bodyType: "",
  vinProvidedFields: [],
};

/** Form values for an existing car (Update details). */
export const valuesFromVehicle = (v: Vehicle): VehicleFormValues => ({
  vinType: v.vinType ?? "standard",
  vin: v.vin,
  make: v.make,
  model: v.model,
  plate: v.plate,
  engineType: v.engineTypeId ? String(v.engineTypeId) : "",
  mileage: String(v.mileageKm),
  engineCc: v.engineCc ? String(v.engineCc) : "",
  year: v.year ? String(v.year) : "",
  color: v.colorId ? String(v.colorId) : "",
  bodyType: v.bodyType,
});

const API_FIELDS: Partial<Record<keyof NewVehicle, FieldName>> = {
  vin: "vin",
  make: "make",
  model: "model",
  plate: "plate",
  engineTypeId: "engineType",
  mileageKm: "mileage",
  engineCc: "engineCc",
  year: "year",
  colorId: "color",
  bodyType: "bodyType",
};

/** The form field a server rejection is about, if any. */
export const formFieldFor = (field: keyof NewVehicle | undefined): FieldName | undefined => (field ? API_FIELDS[field] : undefined);
