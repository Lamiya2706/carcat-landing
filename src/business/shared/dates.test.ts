import { describe, expect, it } from "vitest";
import { addDays, addMonths, daysBetween, daysInMonth, diffYmd, formatDotted } from "./dates";

describe("dates", () => {
  it("adds months and keeps the day inside shorter months", () => {
    expect(addMonths("2026-09-10", 13)).toBe("2027-10-10");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonths("2026-03-15", -3)).toBe("2025-12-15");
  });

  it("adds days across month ends", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("counts days between dates", () => {
    expect(daysBetween("2026-01-01", "2027-01-01")).toBe(365);
    expect(daysBetween("2026-05-10", "2026-05-01")).toBe(-9);
  });

  it("splits a period into years, months and days", () => {
    expect(diffYmd("2026-09-10", "2027-10-18")).toEqual({ years: 1, months: 1, days: 8 });
    expect(diffYmd("2026-01-31", "2026-03-01")).toEqual({ years: 0, months: 1, days: 1 });
    expect(diffYmd("2026-05-20", "2026-05-20")).toEqual({ years: 0, months: 0, days: 0 });
  });

  it("knows month lengths", () => {
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2026, 4)).toBe(30);
  });

  it("formats dates like the Figma fields", () => {
    expect(formatDotted("2026-11-25")).toBe("25.11.2026");
  });
});
