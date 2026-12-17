import { describe, expect, it } from "vitest";
import { photoFieldsChanged, photoFingerprint } from "./photoRefresh";

const car = { make: "Changan", model: "Uni-V", year: 2023, colorId: 3, plate: "99-ES-002" };

describe("photoFieldsChanged", () => {
  it("is false when only spelling of the same values differs", () => {
    expect(photoFieldsChanged(car, { ...car, make: " changan ", plate: "99 es 002" })).toBe(false);
  });

  it.each([
    ["make", { make: "Mercedes" }],
    ["model", { model: "Uni-Z" }],
    ["year", { year: 2024 }],
    ["colour", { colorId: 4 }],
    ["plate", { plate: "10-LL-100" }],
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
