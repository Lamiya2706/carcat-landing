import { describe, expect, it } from "vitest";
import { translate } from "../i18n/useLocale";
import { formatDate, formatDuration, formatLitres, formatMileage } from "./format";

const en = translate("en");
const az = translate("az");

describe("format", () => {
  it("writes dates as day, short month, year in both languages", () => {
    expect(formatDate("2026-09-10", "en")).toBe("10 Sep 2026");
    expect(formatDate("2026-09-10", "az")).toBe("10 sen 2026");
  });

  it("writes service intervals like Figma", () => {
    expect(formatDuration("2026-09-10", "2027-10-18", en)).toBe("1 yr, 1 mo, 8 days");
    expect(formatDuration("2026-09-10", "2027-09-10", en)).toBe("1 yr");
    expect(formatDuration("2026-09-10", "2026-09-11", en)).toBe("1 day");
    expect(formatDuration("2026-09-10", "2026-09-10", en)).toBe("0 days");
    expect(formatDuration("2026-09-10", "2027-03-10", az)).toBe("6 ay");
  });

  it("writes mileage and engine size", () => {
    expect(formatMileage(125600, "en")).toBe("125,600 km");
    expect(formatLitres(2494)).toBe("2.5 L");
    expect(formatLitres(undefined)).toBe("—");
  });
});
