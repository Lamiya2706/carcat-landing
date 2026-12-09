import { describe, expect, it } from "vitest";
import { createMockHistoryService, SHARE_LINK_MINUTES } from "./mockHistoryService";
import { historySummary } from "./totals";

const service = createMockHistoryService({ mileageOf: async () => 125_600, hasDemoHistory: (id) => id !== "veh-4" });

describe("mock history service", () => {
  it("lists visits newest first, the latest at the current mileage", async () => {
    const visits = await service.listVisits("veh-1");
    expect(visits).toHaveLength(6);
    expect(visits[0].mileageKm).toBe(125_600);
    const dates = visits.map((v) => v.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(historySummary(visits).totalCost).toBe(524 + 5 * 154);
  });

  it("has no visits for a car without history", async () => {
    expect(await service.listVisits("veh-4")).toEqual([]);
  });

  it("makes a link that expires in five minutes and carries the options", async () => {
    const before = Date.now();
    const link = await service.createShareLink("veh-1", { showPrices: true, format: "jpg" });
    expect(link.url).toContain("prices=1");
    expect(link.url).toContain("format=jpg");
    const ms = Date.parse(link.expiresAt) - before;
    expect(ms).toBeGreaterThanOrEqual(SHARE_LINK_MINUTES * 60_000);
    expect(ms).toBeLessThan(SHARE_LINK_MINUTES * 60_000 + 5_000);
  });
});
