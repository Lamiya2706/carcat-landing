import type { SelectOption } from "../components/SelectField";
import type { CatalogItem, ColorItem } from "./types";

/** Turns catalogue lists into select options. Names come translated from the API. */
export const toOptions = (values: (string | number)[]): SelectOption[] => values.map((v) => ({ value: String(v), label: String(v) }));

export const itemOptions = (items: CatalogItem[]): SelectOption[] => items.map((i) => ({ value: String(i.id), label: i.name }));

export const colorOptions = (items: ColorItem[]): SelectOption[] => items.map((c) => ({ value: String(c.id), label: c.name, swatch: c.hex }));

/** The catalogue entry whose name matches, ignoring case and spaces (VIN decoder names vs. list names). */
export const findByName = <T extends CatalogItem>(items: T[], name: string | undefined) => {
  const key = name?.toLowerCase().replace(/\s+/g, "");
  return key ? items.find((i) => i.name.toLowerCase().replace(/\s+/g, "") === key) : undefined;
};
