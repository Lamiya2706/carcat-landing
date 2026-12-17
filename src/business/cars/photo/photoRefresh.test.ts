import { describe, expect, it } from "vitest";
import { photoFieldsChanged, photoFingerprint } from "./photoRefresh";

const car = { model: "Uni-V", year: 2023, bodyType: "SUV", colorId: 3 };

describe("photoFieldsChanged", () => {
  it("is false when only spelling of the same values differs", () => {
    expect(photoFieldsChanged(car, { ...car, model: " uni-v ", bodyType: "suv" })).toBe(false);
  });

  it("is false when only the make or plate changes", () => {
    expect(photoFieldsChanged({ ...car, make: "Changan", plate: "99-ES-002" } as typeof car, { ...car, make: "Mercedes", plate: "10-LL-100" } as typeof car)).toBe(false);
  });

  it.each([
    ["model", { model: "Uni-Z" }],
    ["year", { year: 2024 }],
    ["body type", { bodyType: "Sedan" }],
    ["colour", { colorId: 4 }],
  ])("is true when the %s changes", (_name, change) => {
    expect(photoFieldsChanged(car, { ...car, ...change })).toBe(true);
  });
});

describe("photoFingerprint", () => {
  it("tells different photos apart and matches the same bytes", async () => {
    const a = await photoFingerprint(new Blob(["one"]));
    expect(await photoFingerprint(new Blob(["one"]))).toBe(a);
    expect(await photoFingerprint(new Blob(["two"]))).not.toBe(a);
  });
});
