import type { LineItem, ServiceVisit } from "./types";

const sum = (items: LineItem[]) => items.reduce((total, item) => total + item.price, 0);

/** Package + services + products + inspection, before the discount. */
export const visitSubtotal = (v: ServiceVisit) => (v.package?.price ?? 0) + sum(v.services) + sum(v.products) + (v.inspection?.price ?? 0);

/** What the customer paid; never below zero. */
export const visitTotal = (v: ServiceVisit) => Math.max(0, visitSubtotal(v) - v.discount);

/** The "Services" and "Total cost" cards. */
export const historySummary = (visits: ServiceVisit[]) => ({
  services: visits.length,
  totalCost: visits.reduce((total, v) => total + visitTotal(v), 0),
});

/** "524 ₼", "-50 ₼". */
export const formatManat = (amount: number) => `${amount < 0 ? "-" : ""}${Math.abs(amount).toLocaleString("en-US").replace(/,/g, " ")} ₼`;
