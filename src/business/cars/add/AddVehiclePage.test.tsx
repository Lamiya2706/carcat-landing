import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderBusiness } from "../../test/render";
import { AddVehiclePage } from "./AddVehiclePage";

describe("AddVehiclePage", () => {
  it("shows every problem on submit and focuses the first field", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    await user.click(await screen.findByRole("button", { name: "Add vehicle" }));
    expect(await screen.findAllByText("This field is required.")).toHaveLength(10);
    expect(screen.getByLabelText("VIN number")).toHaveFocus();
  });

  it("formats the VIN and plate while typing and checks the VIN type", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    const vin = await screen.findByLabelText("VIN number");
    await user.type(vin, "1hgcm8263");
    await user.type(screen.getByLabelText("Plate number"), "99es002");
    expect(vin).toHaveValue("1HGCM8263");
    expect(screen.getByLabelText("Plate number")).toHaveValue("99-ES-002");
    await user.click(screen.getByRole("button", { name: "Add vehicle" }));
    expect(await screen.findByText(/A standard VIN has 17 letters/)).toBeInTheDocument();
  });
});
