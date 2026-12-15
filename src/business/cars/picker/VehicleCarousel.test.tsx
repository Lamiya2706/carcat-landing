import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { renderBusiness } from "../../test/render";
import type { Vehicle } from "../types";
import { restingLeft } from "./scrollTrack";
import { VehicleCarousel } from "./VehicleCarousel";

const car = (id: string, make: string): Vehicle =>
  ({ id, make, model: "X", plate: `10-AA-${id}`, vin: "", mileageKm: 1000, year: 2020 }) as Vehicle;
const cars = [car("1", "Toyota"), car("2", "Bmw"), car("3", "Kia")];

function Harness() {
  const [id, setId] = useState("1");
  return <VehicleCarousel cars={cars} selectedId={id} onSelect={setId} />;
}

const pressed = () => screen.getAllByRole("button", { pressed: true }).map((b) => b.getAttribute("aria-label"));

describe("VehicleCarousel", () => {
  it("‹ › switch to the previous / next car and stop at the ends", async () => {
    const user = userEvent.setup();
    renderBusiness(<Harness />);
    const prev = await screen.findByRole("button", { name: "Previous car" });
    const next = screen.getByRole("button", { name: "Next car" });
    expect(prev).toBeDisabled();
    expect(pressed()).toEqual(["Toyota X, 10-AA-1"]);

    await user.click(next);
    expect(pressed()).toEqual(["Bmw X, 10-AA-2"]);
    await user.click(next);
    expect(pressed()).toEqual(["Kia X, 10-AA-3"]);
    expect(next).toBeDisabled();

    await user.click(prev);
    expect(pressed()).toEqual(["Bmw X, 10-AA-2"]);
  });

  it("rests the first car at the start and lets the previous car peek in for the others", () => {
    expect(restingLeft(2, 2, 72)).toBe(0);
    expect(restingLeft(318, 2, 72)).toBe(244);
    expect(restingLeft(50, 2, 72)).toBe(0);
  });
});
