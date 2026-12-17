import type { SelectOption } from "../components/SelectField";
import type { CatalogItem, ColorItem } from "./types";

/** Turns catalogue lists into select options. Names come translated from the API. */
export const toOptions = (values: (string | number)[]): SelectOption[] => values.map((v) => ({ value: String(v), label: String(v) }));

export const itemOptions = (items: CatalogItem[]): SelectOption[] => items.map((i) => ({ value: String(i.id), label: i.name }));

export const colorOptions = (items: ColorItem[]): SelectOption[] => items.map((c) => ({ value: String(c.id), label: c.name, swatch: c.hex }));

/**
 * For matching names from different sources: case, spaces and accents ignored, and the Azerbaijani /
 * Turkish dotted İ and dotless ı read as plain i (the API can answer "İnsight" for the list's "Insight").
 */
export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase().replace(/\s+/g, " ").trim();

/**
 * The catalogue label a decoded value stands for. The VIN decoder's words are shorter than the
 * catalogue's ("Wagon" for "Wagon / Estate", "Petrol" for "Petrol (Gasoline)"), so after an exact
 * match this looks for a label with the value as one of its parts, then one that starts with it.
 */
export function matchLabel(labels: string[], value: string | undefined): string | undefined {
  const key = value ? normalize(value) : "";
  if (!key) return undefined;
  const parts = (label: string) => normalize(label).split(/\s*[/()]\s*/).filter(Boolean);
  return (
    labels.find((l) => normalize(l) === key) ??
    labels.find((l) => parts(l).includes(key)) ??
    labels.find((l) => normalize(l).startsWith(key))
  );
}

export const findByName = <T extends CatalogItem>(items: T[], name: string | undefined) => {
  const label = matchLabel(items.map((i) => i.name), name);
  return label === undefined ? undefined : items.find((i) => i.name === label);
};
