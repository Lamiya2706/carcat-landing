import { describe, expect, it } from "vitest";
import { dueServices } from "./MaintenanceStatus";
import type { ScheduleItem } from "./schedule/types";

const item = (id: string, lastKm: number, nextKm: number | null, hidden = false): ScheduleItem => ({
  id,
  name: { az: id, en: id, ru: id },
  last: { date: null, km: lastKm },
  next: nextKm === null ? null : { date: null, km: nextKm },
  interval: nextKm === null ? null : { km: nextKm - lastKm, months: null },
  used: null,
  editable: true,
  lastFromPartner: false,
  hidden,
});

describe("dueServices", () => {
  it("lists the services due soon or now, most worn first, leaving out fine, unscheduled and hidden ones", () => {
    const items = [item("fine", 100_000, 110_000), item("soon", 94_000, 102_000), item("now", 90_000, 100_500), item("none", 0, null), item("hidden", 90_000, 100_000, true)];
    const due = dueServices(items, 100_000);
    expect(due.map((d) => [d.item.id, d.tone])).toEqual([
      ["now", "error"],
      ["soon", "warning"],
    ]);
  });

  it("is empty when every service is fine", () => {
    expect(dueServices([item("fine", 100_000, 110_000)], 101_000)).toEqual([]);
  });
});
