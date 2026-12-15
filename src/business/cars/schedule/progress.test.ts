import { describe, expect, it } from "vitest";
import { hiddenLast, percentLeft, serviceProgress } from "./progress";
import type { ScheduleItem } from "./types";

const item = (last: ScheduleItem["last"], next: ScheduleItem["next"], used: number | null = null) => ({ last, next, used });
const today = "2026-12-08";

describe("serviceProgress", () => {
  it("uses distance when it runs out first (Figma brake pads: 25% used)", () => {
    const p = serviceProgress(item({ km: 121_350, date: "2026-11-08" }, { km: 138_350, date: "2027-12-08" }), 125_600, today);
    expect(percentLeft(p.left)).toBe(75);
    expect(p.tone).toBe("success");
  });

  it("uses time when it runs out first", () => {
    const p = serviceProgress(item({ km: 120_000, date: "2025-12-08" }, { km: 135_000, date: "2026-12-08" }), 120_500, today);
    expect(p.left).toBe(0);
    expect(p.tone).toBe("error");
  });

  it("turns orange below half and red below 15% left", () => {
    const at = (km: number) => serviceProgress(item({ km: 0, date: today }, { km: 100, date: "2030-01-01" }), km, today);
    expect(at(49).tone).toBe("success");
    expect(at(57).tone).toBe("warning");
    expect(at(96).tone).toBe("error");
  });

  it("never goes past 0% or 100%", () => {
    expect(serviceProgress(item({ km: 0, date: today }, { km: 100, date: "2030-01-01" }), 500, today).left).toBe(0);
    expect(serviceProgress(item({ km: 100, date: today }, { km: 200, date: "2030-01-01" }), 50, today).left).toBe(1);
  });

  it("works it out from the car's mileage even when the backend sends a share", () => {
    const p = serviceProgress(item({ km: 0, date: "2018-01-01" }, { km: 10_000, date: "2019-01-01" }, 0), 128_565, today);
    expect(p.left).toBe(0);
    expect(p.tone).toBe("error");
  });

  it("uses the backend's share when there is no last service", () => {
    expect(percentLeft(serviceProgress(item(null, { km: 50_000, date: null }, 0.4), 0, today).left)).toBe(60);
    expect(serviceProgress(item(null, null, 0.4), 0, today).left).toBe(0);
  });

  it("goes by distance alone for a service without dates", () => {
    const p = serviceProgress(item({ km: 40_000, date: null }, { km: 50_000, date: null }), 44_000, today);
    expect(percentLeft(p.left)).toBe(60);
  });

  it("counts not scheduled and never serviced items as due", () => {
    expect(serviceProgress(item(null, null), 1000, today).left).toBe(0);
    expect(serviceProgress(item(null, { km: 1000, date: today }), 1000, today).left).toBe(0);
  });
});

describe("hiddenLast", () => {
  it("moves hidden items to the end and keeps the rest in order", () => {
    const rows = [
      { part: "a", hidden: false },
      { part: "b", hidden: true },
      { part: "c", hidden: false },
      { part: "d", hidden: true },
    ];
    expect(hiddenLast(rows).map((r) => r.part)).toEqual(["a", "c", "b", "d"]);
  });
});
