import { describe, expect, it } from "vitest";
import { sortByMileage } from "./types";

const cars = [{ mileageKm: 20 }, { mileageKm: 5 }, { mileageKm: 90 }];

describe("sortByMileage", () => {
  it("sorts highest or lowest first, and keeps the order when not sorting", () => {
    expect(sortByMileage(cars, "mileageDesc").map((c) => c.mileageKm)).toEqual([90, 20, 5]);
    expect(sortByMileage(cars, "mileageAsc").map((c) => c.mileageKm)).toEqual([5, 20, 90]);
    expect(sortByMileage(cars)).toBe(cars);
  });
});
