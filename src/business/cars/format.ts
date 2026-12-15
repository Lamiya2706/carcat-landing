import type { Lang, Translate } from "../i18n/useLocale";
import { diffYmd, shortMonthName, type IsoDate } from "../shared/dates";
import type { Vehicle } from "./types";

const locale = (lang: Lang) => (lang === "az" ? "az-Latn-AZ" : "en-US");

/** cm³ to litres: 2494 -> "2.5 L"; "—" when unknown. */
export const formatLitres = (cc: number | undefined) => (cc ? `${(cc / 1000).toFixed(1)} L` : "—");

/** "Petrol · 2.5 L". The engine type name comes translated from the API. */
export const formatEngine = (v: Vehicle, t: Translate) =>
  [v.engineType ? t(v.engineType) : null, v.engineCc ? formatLitres(v.engineCc) : null].filter(Boolean).join(" · ") || "—";

/** "125,600 km" (en) / "125 600 km" (az) */
export const formatMileage = (km: number, lang: Lang) => `${km.toLocaleString(locale(lang))} km`;

/** "2020 · Sedan", leaving out what is unknown. */
export const formatYearBody = (v: Vehicle, t: Translate) => [v.year || null, v.bodyType ? t(v.bodyType) : null].filter(Boolean).join(" · ") || "—";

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

/** A service interval in months, as "1 yr, 6 mo"; "—" for a distance-only service. */
export function formatMonths(total: number | null, t: Translate) {
  if (!total) return "—";
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts = [years ? `${years} ${t("yr")}` : "", months ? `${months} ${t("mo")}` : ""].filter(Boolean);
  return parts.length ? parts.join(", ") : `0 ${t("days")}`;
}
