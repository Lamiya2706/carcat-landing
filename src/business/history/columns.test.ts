import { describe, expect, it } from "vitest";
import { historyColumns } from "./columns";
import { createMockHistoryService } from "./mockHistoryService";

const service = createMockHistoryService({ mileageOf: async () => 125_600, hasDemoHistory: () => true });

describe("historyColumns", () => {
  it("puts the chosen visit alone on the left and the rest on the right, like Figma", async () => {
    const visits = await service.listVisits("veh-1");
    const [left, right] = historyColumns(visits, visits[3].id, 2);
    expect(left).toEqual([visits[3]]);
    expect(right).toEqual(visits.filter((_, i) => i !== 3));
  });

  it("falls back to the newest visit, and keeps one column on small screens", async () => {
    const visits = await service.listVisits("veh-1");
    expect(historyColumns(visits, null, 2)[0]).toEqual([visits[0]]);
    expect(historyColumns(visits, visits[2].id, 1)).toEqual([visits]);
    expect(historyColumns([], null, 2)).toEqual([[], []]);
  });
});
