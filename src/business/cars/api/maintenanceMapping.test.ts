import { describe, expect, it } from "vitest";
import { lineToItem, parseApiDate } from "./maintenanceMapping";

const line = {
  percentageId: 44,
  serviceName: "Oil",
  serviceNameAz: "Yağ",
  serviceNameEn: "Oil",
  serviceNameRu: "Масло",
  intervalKm: 10000,
  intervalMonth: 12,
  kmPercentage: 40,
  monthPercentage: 20,
  lastServiceKm: 40000,
  lastServiceDate: "01 Jun, 2026",
  nextServiceKm: 50000,
  nextServiceDate: "01 Jun, 2027",
  status: "CREATED",
  editable: true,
};

describe("maintenance mapping", () => {
  it("reads the API's dates", () => {
    expect(parseApiDate("01 Jun, 2026")).toBe("2026-06-01");
    expect(parseApiDate("9 Dec 2026")).toBe("2026-12-09");
    expect(parseApiDate("2026-06-01")).toBe("2026-06-01");
    expect(parseApiDate("01.06.2026")).toBe("2026-06-01");
    expect(parseApiDate("01 İyn, 2026")).toBeNull();
    expect(parseApiDate(null)).toBeNull();
  });

  it("turns a maintenance line into a schedule row", () => {
    expect(lineToItem(line)).toEqual({
      id: "44",
      name: { az: "Yağ", en: "Oil", ru: "Масло" },
      last: { date: "2026-06-01", km: 40000 },
      next: { date: "2027-06-01", km: 50000 },
      interval: { km: 10000, months: 12 },
      used: 0.4,
      editable: true,
      lastFromPartner: false,
      hidden: false,
    });
  });

  it("marks a partner's service and a line without a schedule", () => {
    const item = lineToItem({ ...line, status: "EDITED_BY_PARTNER", lastServiceDate: null, nextServiceKm: null, kmPercentage: null, monthPercentage: null }, true);
    expect(item).toMatchObject({ last: { date: null, km: 40000 }, next: null, used: null, lastFromPartner: true, hidden: true });
  });

  it("keeps a service due by distance only (no month interval, no next date)", () => {
    const item = lineToItem({ ...line, intervalMonth: null, nextServiceDate: null, kmPercentage: 0, monthPercentage: null });
    expect(item).toMatchObject({ next: { date: null, km: 50000 }, interval: { km: 10000, months: null }, used: 0 });
  });
});
