/**
 * Calendar dates as ISO strings ("2026-09-10"), the format the API exchanges.
 * Kept free of time zones: a date is a day, not an instant.
 */
export type IsoDate = string;

const pad = (n: number) => String(n).padStart(2, "0");

export const toIso = (d: Date): IsoDate => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function fromIso(iso: IsoDate): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const todayIso = () => toIso(new Date());

export const daysInMonth = (year: number, month: number /* 1–12 */) => new Date(year, month, 0).getDate();

/** Adds months, clamping the day to the end of shorter months (31 Jan + 1 mo = 28/29 Feb). */
export function addMonths(iso: IsoDate, months: number): IsoDate {
  const [y, m, d] = iso.split("-").map(Number);
  const total = y * 12 + (m - 1) + months;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return `${year}-${pad(month)}-${pad(Math.min(d, daysInMonth(year, month)))}`;
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return toIso(d);
}

/** Whole days from a to b (negative when b is earlier). */
export const daysBetween = (a: IsoDate, b: IsoDate) => Math.round((fromIso(b).getTime() - fromIso(a).getTime()) / 86_400_000);

/** Calendar difference from a to b in years, months and days (a ≤ b). */
export function diffYmd(a: IsoDate, b: IsoDate): { years: number; months: number; days: number } {
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  let months = (y2 - y1) * 12 + (m2 - m1);
  let days = d2 - d1;
  if (days < 0) {
    months -= 1;
    const prev = m2 === 1 ? { y: y2 - 1, m: 12 } : { y: y2, m: m2 - 1 };
    days += daysInMonth(prev.y, prev.m);
  }
  return { years: Math.floor(months / 12), months: months % 12, days };
}

/** "25.11.2026", as in the Figma date fields. */
export function formatDotted(iso: IsoDate) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

/** Month names, kept here because browsers' Azerbaijani month data is incomplete (they print "M09"). */
const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  az: ["Yanvar", "Fevral", "Mart", "Aprel", "May", "İyun", "İyul", "Avqust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"],
};
const SHORT_MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  az: ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avq", "sen", "okt", "noy", "dek"],
};

export const monthNames = (lang: "en" | "az") => MONTHS[lang];
export const shortMonthName = (month: number /* 1–12 */, lang: "en" | "az") => SHORT_MONTHS[lang][month - 1];
