import { describe, expect, it } from "vitest";
import { todayIso } from "../../shared/dates";
import { createMockScheduleService } from "./mockScheduleService";

const service = () => createMockScheduleService({ mileageOf: async () => 125_600, hasDemoSchedule: (id) => id === "demo" });
const ids = (items: { id: string }[]) => items.map((i) => i.id);

describe("mock ScheduleService", () => {
  it("gives demo cars the Figma schedule and new cars an empty one", async () => {
    const demo = await service().getSchedule("demo");
    expect(ids(demo.items)).toEqual(["brakePads", "cabinFilter", "engineOil", "fuelFilter", "battery", "transmissionOil"]);
    expect(demo.items.find((i) => i.id === "battery")?.hidden).toBe(true);
    const fresh = await service().getSchedule("new");
    expect(fresh.items.every((i) => i.next === null)).toBe(true);
  });

  it("adds a schedule from the last service and works out the next one", async () => {
    const s = await service().addSchedule("new", "engineOil", { last: { date: "2026-06-01", km: 100_000 } });
    expect(s.items.find((i) => i.id === "engineOil")).toMatchObject({ next: { date: "2026-12-01", km: 110_000 } });
  });

  it("makes a never serviced item due today at the current mileage", async () => {
    const s = await service().addSchedule("new", "fuelFilter", { last: null });
    expect(s.items.find((i) => i.id === "fuelFilter")).toMatchObject({ last: null, next: { date: todayIso(), km: 125_600 } });
  });

  it("hides and shows items", async () => {
    const svc = service();
    const s = await svc.setHidden("demo", "battery", false);
    expect(s.items.find((i) => i.id === "battery")?.hidden).toBe(false);
  });
});
