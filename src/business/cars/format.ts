import type { Lang, Translate } from "../i18n/useLocale";
import { diffYmd, shortMonthName, type IsoDate } from "../shared/dates";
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

/** "2.5 L" */
export const formatLitres = (litres: number | undefined) => (litres ? `${litres.toFixed(1)} L` : "—");

export const fuelLabel = (fuel: FuelType, t: Translate) => t(FUEL_LABEL[fuel]);

/** "10 Sep 2026" (en) / "10 sen 2026" (az): day, short month, year, in that order for both languages. */
export function formatDate(iso: IsoDate, lang: Lang) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${shortMonthName(month, lang)} ${year}`;
}

/** "1 yr, 1 mo, 8 days" between two dates; "0 days" when they are the same. */
export function formatDuration(from: IsoDate, to: IsoDate, t: Translate) {
  const { years, months, days } = diffYmd(from, to);
  const parts = [
    years ? `${years} ${t("yr")}` : "",
    months ? `${months} ${t("mo")}` : "",
    days ? `${days} ${days === 1 ? t("day") : t("days")}` : "",
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : `0 ${t("days")}`;
}
