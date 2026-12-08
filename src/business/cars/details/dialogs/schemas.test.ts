import { describe, expect, it } from "vitest";
import { addDays, todayIso } from "../../../shared/dates";
import { addScheduleSchema, editScheduleSchema, mileageSchema } from "./schemas";

const messages = (r: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((r.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("pop-up schemas", () => {
  it("Add schedule needs the last service unless never serviced", () => {
    const schema = addScheduleSchema(125_600, false);
    expect(messages(schema.safeParse({ transmission: "", lastDate: "", lastKm: "", never: false }))).toEqual({
      lastDate: "This field is required.",
      lastKm: "This field is required.",
    });
    expect(schema.parse({ transmission: "", lastDate: "", lastKm: "", never: true })).toEqual({ last: null, transmissionType: undefined });
    expect(schema.parse({ transmission: "", lastDate: "2026-01-02", lastKm: "100000", never: false })).toEqual({
      last: { date: "2026-01-02", km: 100_000 },
      transmissionType: undefined,
    });
  });

  it("Add schedule rejects a future date, a mileage above the car's, and a missing gearbox", () => {
    const errors = messages(addScheduleSchema(125_600, true).safeParse({ transmission: "", lastDate: addDays(todayIso(), 1), lastKm: "200000", never: false }));
    expect(errors.transmission).toBe("This field is required.");
    expect(errors.lastDate).toMatch(/future/);
    expect(errors.lastKm).toMatch(/current mileage/);
  });

  it("Edit schedule keeps the next service after the last", () => {
    const errors = messages(editScheduleSchema(125_600).safeParse({ lastDate: "2026-05-01", lastKm: "120000", nextDate: "2026-04-01", nextKm: "110000" }));
    expect(errors.nextDate).toMatch(/after the last/);
    expect(errors.nextKm).toMatch(/after the last/);
  });

  it("Edit mileage only goes up", () => {
    const schema = mileageSchema(125_600);
    expect(messages(schema.safeParse({ km: "100" })).km).toBe("The mileage can't go down.");
    expect(messages(schema.safeParse({ km: "" })).km).toBe("This field is required.");
    expect(schema.parse({ km: "131250" })).toBe(131_250);
  });
});
