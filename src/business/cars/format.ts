import type { Lang, Translate } from "../i18n/useLocale";
import type { FuelType, Vehicle } from "./types";

const FUEL_LABEL: Record<FuelType, string> = {
  petrol: "Petrol",
  diesel: "Diesel",
  hybrid: "Hybrid",
  electric: "Electric",
  gas: "Gas",
};

const locale = (lang: Lang) => (lang === "az" ? "az-Latn-AZ" : "en-US");

/** "Petrol · 2.5 L" */
export const formatEngine = (v: Vehicle, t: Translate) =>
  [t(FUEL_LABEL[v.fuel]), v.engineLitres ? `${v.engineLitres.toFixed(1)} L` : null].filter(Boolean).join(" · ");

/** "125,600 km" (en) / "125 600 km" (az) */
export const formatMileage = (km: number, lang: Lang) => `${km.toLocaleString(locale(lang))} km`;

/** "2020 · Sedan" */
export const formatYearBody = (v: Vehicle, t: Translate) => `${v.year} · ${t(v.bodyType)}`;
