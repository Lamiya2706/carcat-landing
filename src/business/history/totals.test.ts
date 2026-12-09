import { describe, expect, it } from "vitest";
import { formatManat, historySummary, visitSubtotal, visitTotal } from "./totals";
import type { ServiceVisit } from "./types";

const visit = (overrides: Partial<ServiceVisit> = {}): ServiceVisit => ({
  id: "v",
  center: { name: "Hyper Service" },
  date: "2026-10-27",
  time: "11:30",
  mileageKm: 125_600,
  package: { name: "Hyper extra", price: 129 },
  services: [
    { name: "Oil change", price: 75 },
    { name: "Tire services", price: 55 },
    { name: "Brake services", price: 65 },
  ],
  products: [
    { name: "Engine oil", price: 75 },
    { name: "Summer tire", price: 55 },
    { name: "Front brake pads", price: 65 },
  ],
  inspection: { price: 55 },
  discount: 50,
  ...overrides,
});

describe("history totals", () => {
  it("adds every part of the visit (Figma: 574 − 50 = 524)", () => {
    expect(visitSubtotal(visit())).toBe(574);
    expect(visitTotal(visit())).toBe(524);
  });

  it("works without a package or inspection", () => {
    expect(visitSubtotal(visit({ package: undefined, inspection: undefined, products: [], discount: 0 }))).toBe(195);
  });

  it("never goes below zero", () => {
    expect(visitTotal(visit({ discount: 10_000 }))).toBe(0);
  });

  it("sums the visits for the overview cards", () => {
    const small = visit({ package: { name: "Hyper standard", price: 99 }, services: [{ name: "Oil change", price: 55 }], products: [], inspection: undefined, discount: 0 });
    expect(historySummary([visit(), small])).toEqual({ services: 2, totalCost: 678 });
    expect(historySummary([])).toEqual({ services: 0, totalCost: 0 });
  });

  it("formats manats", () => {
    expect(formatManat(524)).toBe("524 ₼");
    expect(formatManat(-50)).toBe("-50 ₼");
    expect(formatManat(12_450)).toBe("12 450 ₼");
  });
});
