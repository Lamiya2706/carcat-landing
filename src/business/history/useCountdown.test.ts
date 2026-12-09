import { describe, expect, it } from "vitest";
import { formatClock } from "./useCountdown";

describe("formatClock", () => {
  it("shows minutes and seconds", () => {
    expect(formatClock(300)).toBe("05:00");
    expect(formatClock(61)).toBe("01:01");
    expect(formatClock(0)).toBe("00:00");
  });
});
