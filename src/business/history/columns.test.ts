import { describe, expect, it } from "vitest";
import { createMockHistoryService } from "./mockHistoryService";
import { splitIntoColumns } from "./columns";

const service = createMockHistoryService({ mileageOf: async () => 125_600, hasDemoHistory: () => true });

describe("splitIntoColumns", () => {
  it("puts the open card alone on the left and the closed ones on the right, like Figma", async () => {
    const visits = await service.listVisits("veh-1");
    const [left, right] = splitIntoColumns(visits, 2, new Set([visits[0].id]));
    expect(left.map((v) => v.id)).toEqual([visits[0].id]);
    expect(right).toHaveLength(5);
  });

  it("alternates when every card is closed, and keeps one column on small screens", async () => {
    const visits = await service.listVisits("veh-1");
    const [left, right] = splitIntoColumns(visits, 2, new Set());
    expect(left).toHaveLength(3);
    expect(right).toHaveLength(3);
    expect(splitIntoColumns(visits, 1, new Set())[0]).toEqual(visits);
  });
});
