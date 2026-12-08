import { describe, expect, it } from "vitest";
import { todayIso } from "../../shared/dates";
import { createMockScheduleService } from "./mockScheduleService";

const service = () => createMockScheduleService({ mileageOf: async () => 125_600, hasDemoSchedule: (id) => id === "demo" });
const parts = (items: { part: string }[]) => items.map((i) => i.part);

describe("mock ScheduleService", () => {
  it("gives demo cars the Figma schedule and new cars an empty one", async () => {
    const demo = await service().getSchedule("demo");
    expect(parts(demo.items)).toEqual(["brakePads", "cabinFilter", "engineOil", "fuelFilter", "battery", "transmissionOil"]);
    expect(demo.items.find((i) => i.part === "battery")?.hidden).toBe(true);
    const fresh = await service().getSchedule("new");
    expect(fresh.items.every((i) => i.next === null)).toBe(true);
  });

  it("adds a schedule from the last service and works out the next one", async () => {
    const s = await service().addSchedule("new", "engineOil", { last: { date: "2026-06-01", km: 100_000 } });
    expect(s.items.find((i) => i.part === "engineOil")).toMatchObject({ next: { date: "2026-12-01", km: 110_000 } });
  });

  it("uses the gearbox for transmission oil", async () => {
    const s = await service().addSchedule("new", "transmissionOil", { last: { date: "2026-01-01", km: 90_000 }, transmissionType: "at4" });
    expect(s.items.find((i) => i.part === "transmissionOil")).toMatchObject({ transmissionType: "at4", next: { km: 130_000 } });
  });

  it("makes a never serviced item due today at the current mileage", async () => {
    const s = await service().addSchedule("new", "fuelFilter", { last: null });
    expect(s.items.find((i) => i.part === "fuelFilter")).toMatchObject({ last: null, next: { date: todayIso(), km: 125_600 } });
  });

  it("deletes, hides and shows schedules", async () => {
    const svc = service();
    await svc.getSchedule("demo");
    let s = await svc.deleteSchedule("demo", "brakePads");
    expect(s.items[0]).toMatchObject({ last: null, next: null });
    s = await svc.setHidden("demo", "battery", false);
    expect(s.items.find((i) => i.part === "battery")?.hidden).toBe(false);
  });

  it("adds the axle oils for rear and all-wheel drive and removes them again", async () => {
    const svc = service();
    expect(parts((await svc.setDrivetrain("demo", "awd")).items)).toContain("transferCaseOil");
    const rwd = await svc.setDrivetrain("demo", "rwd");
    expect(rwd.drivetrain).toBe("rwd");
    expect(parts(rwd.items)).toContain("differentialOil");
    expect(parts(rwd.items)).not.toContain("transferCaseOil");
    expect(parts((await svc.setDrivetrain("demo", "fwd")).items)).not.toContain("differentialOil");
  });
});
