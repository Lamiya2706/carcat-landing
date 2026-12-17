import { describe, expect, it } from "vitest";
import { findByName, matchLabel } from "./options";

const BODIES = ["Sedan", "SUV", "Crossover", "Wagon / Estate", "Other"];

describe("matchLabel", () => {
  it("matches exactly, ignoring case and spaces", () => {
    expect(matchLabel(BODIES, "sedan")).toBe("Sedan");
  });
  it("matches the decoder's short word to a longer catalogue label", () => {
    expect(matchLabel(BODIES, "Wagon")).toBe("Wagon / Estate");
    expect(matchLabel(BODIES, "Estate")).toBe("Wagon / Estate");
  });
  it("is undefined when nothing fits", () => {
    expect(matchLabel(BODIES, "Limousine")).toBeUndefined();
    expect(matchLabel(BODIES, undefined)).toBeUndefined();
  });
});

describe("findByName", () => {
  it("finds an engine type by the decoder's label", () => {
    const engines = [
      { id: 1, name: "Petrol (Gasoline)" },
      { id: 6, name: "Gas (LPG / CNG)" },
      { id: 8, name: "Diesel Hybrid" },
      { id: 2, name: "Diesel" },
    ];
    expect(findByName(engines, "Petrol")?.id).toBe(1);
    expect(findByName(engines, "Diesel")?.id).toBe(2);
    expect(findByName(engines, "LPG")?.id).toBe(6);
  });
});

describe("normalize", () => {
  it("reads the dotted İ and dotless ı as i", async () => {
    const { normalize } = await import("./options");
    expect(normalize("İnsight")).toBe(normalize("Insight"));
    expect(normalize("Hıbrid")).toBe("hibrid");
  });
});
