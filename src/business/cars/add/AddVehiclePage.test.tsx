import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderBusiness } from "../../test/render";
import { AddVehiclePage } from "./AddVehiclePage";

describe("AddVehiclePage", () => {
  it("shows every problem on submit and focuses the first field", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    await user.click(await screen.findByRole("button", { name: "Add vehicle" }));
    expect(await screen.findAllByText("This field is required.")).toHaveLength(9);
    expect(screen.getByLabelText("VIN number")).toHaveFocus();
  });

  it("formats the VIN and checks the VIN type", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    const vin = await screen.findByLabelText("VIN number");
    await user.type(vin, "1hgcm8263");
    expect(vin).toHaveValue("1HGCM8263");
    await user.click(screen.getByRole("button", { name: "Add vehicle" }));
    expect(await screen.findByText(/A standard VIN has 17 letters/)).toBeInTheDocument();
  });

  it("keeps the other fields disabled until the VIN is complete", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    const vin = await screen.findByLabelText("VIN number");
    expect(screen.getByLabelText("Plate number")).toBeDisabled();
    expect(screen.getByText(/Enter the full VIN first/)).toBeInTheDocument();
    await user.type(vin, "1hgcm8263");
    expect(screen.getByLabelText("Plate number")).toBeDisabled();
    await user.type(vin, "3a004352");
    const plate = screen.getByLabelText("Plate number");
    expect(plate).toBeEnabled();
    await user.type(plate, "99es002");
    expect(plate).toHaveValue("99-ES-002");
  });

  it("fills the details the VIN check finds", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    await user.type(await screen.findByLabelText("VIN number"), "JTDBR32E720123456");
    expect(await screen.findByText(/We filled in what we found for this VIN/)).toBeInTheDocument();
    expect(screen.getByLabelText("Engine size (cm³)")).toHaveValue("2494");
  });

  it("fills plate, mileage and colour for a car CarCat already knows", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    await user.type(await screen.findByLabelText("VIN number"), "KNDPM3AC5M7123456");
    expect(await screen.findByDisplayValue("88-BX-793")).toBeInTheDocument();
    expect(screen.getByDisplayValue("42000")).toBeInTheDocument();
    // the check's "SPORTAGE" is shown as the list's "Sportage"
    expect(await screen.findByText("Sportage")).toBeInTheDocument();
  });

  it("asks before cancelling with something typed", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    await user.type(await screen.findByLabelText("VIN number"), "JTD");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText("Discard changes?")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Keep editing" }));
    expect(screen.getByLabelText("VIN number")).toHaveValue("JTD");
  });

  it("stops a VIN that is already in a business garage", async () => {
    const user = userEvent.setup();
    renderBusiness(<AddVehiclePage />);
    // veh-1 of the test garage
    await user.type(await screen.findByLabelText("VIN number"), "8GACJKLS2PF201401");
    expect(await screen.findByText("A car with this VIN code already exists")).toBeInTheDocument();
  });
});
