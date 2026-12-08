import type { SelectOption } from "../components/SelectField";
import type { Translate } from "../i18n/useLocale";
import type { FuelType } from "./types";

/** Fixed choices of the Add vehicle form. Labels are English source strings, translated with t(). */

export const FUEL_TYPES: { value: FuelType; label: string }[] = [
  { value: "petrol", label: "Petrol" },
  { value: "diesel", label: "Diesel" },
  { value: "hybrid", label: "Hybrid" },
  { value: "electric", label: "Electric" },
  { value: "gas", label: "Gas" },
];

export const BODY_TYPES = ["Sedan", "SUV", "Hatchback", "Coupe", "Wagon", "Minivan", "Pickup", "Convertible"];

export const COLORS: { name: string; swatch: string }[] = [
  { name: "Black", swatch: "#121212" },
  { name: "White", swatch: "#F5F5F5" },
  { name: "Blue", swatch: "#1E6FE8" },
  { name: "Green", swatch: "#2DC23B" },
  { name: "Red", swatch: "#E5383B" },
  { name: "Yellow", swatch: "#F5CE2B" },
  { name: "Beige", swatch: "#E8DFC9" },
  { name: "Grey", swatch: "#8A8A8A" },
  { name: "Silver", swatch: "#C9CDD2" },
  { name: "Brown", swatch: "#7A4B2A" },
];

const FIRST_YEAR = 1980;

/** Model years, newest first: next year down to 1980. */
export const modelYears = (now = new Date()) =>
  Array.from({ length: now.getFullYear() + 1 - FIRST_YEAR + 1 }, (_, i) => String(now.getFullYear() + 1 - i));

export const toOptions = (values: string[]): SelectOption[] => values.map((v) => ({ value: v, label: v }));

export const fuelOptions = (t: Translate): SelectOption[] => FUEL_TYPES.map((f) => ({ value: f.value, label: t(f.label) }));
export const bodyOptions = (t: Translate): SelectOption[] => BODY_TYPES.map((b) => ({ value: b, label: t(b) }));
export const colorOptions = (t: Translate): SelectOption[] => COLORS.map((c) => ({ value: c.name, label: t(c.name), swatch: c.swatch }));
