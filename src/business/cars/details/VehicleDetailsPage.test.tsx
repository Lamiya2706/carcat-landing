import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toaster } from "../../components/toaster";
import { renderBusiness } from "../../test/render";
import { vehicleService } from "../vehicleService";
import { VehicleDetailsPage } from "./VehicleDetailsPage";

const open = (id: string) => history.replaceState(null, "", `/business/cars/details/?id=${id}`);
const row = (name: string) => screen.getByText(name).closest("tr")!;

describe("VehicleDetailsPage", () => {
  beforeEach(() => open("veh-1"));

  it("shows the car and its service schedule", async () => {
    renderBusiness(<VehicleDetailsPage />);
    expect(await screen.findByRole("heading", { name: "Toyota Camry" })).toBeInTheDocument();
    expect(screen.getByText("10-ES-001")).toBeInTheDocument();
    expect(screen.getByText("125,600 km")).toBeInTheDocument();
    expect(await screen.findByText("Brake pads")).toBeInTheDocument();
    expect(within(row("Brake pads")).getByText("Left: 75%")).toBeInTheDocument();
    expect(within(row("Fuel filter")).getAllByText("Not scheduled")).toHaveLength(2);
    expect(within(row("Battery")).getByRole("button", { name: "Show details" })).toBeInTheDocument();
  });

  it("shows the VIN as read-only in Update details", async () => {
    const user = userEvent.setup();
    renderBusiness(<VehicleDetailsPage />);
    await user.click(await screen.findByRole("button", { name: "Update details" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByLabelText("VIN number")).toBeDisabled();
    expect(within(dialog).getByLabelText("Plate number")).toBeEnabled();
  });

  it("shows a hidden item and hides it again", async () => {
    const user = userEvent.setup();
    renderBusiness(<VehicleDetailsPage />);
    await user.click(await screen.findByRole("button", { name: "Show details" }));
    await user.click(await screen.findByRole("button", { name: "More actions: Battery" }));
    await user.click(await screen.findByRole("menuitem", { name: "Hide" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Show details" })).toBeInTheDocument());
  });

  it("adds a schedule to an item that has none", async () => {
    const user = userEvent.setup();
    renderBusiness(<VehicleDetailsPage />);
    await user.click(await screen.findByRole("button", { name: "Add schedule: Fuel filter" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByText("Never serviced"));
    await user.click(within(dialog).getByRole("button", { name: "Add" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "More actions: Fuel filter" })).toBeInTheDocument());
  });

  it("opens Edit schedule when a service row is clicked", async () => {
    const user = userEvent.setup();
    renderBusiness(<VehicleDetailsPage />);
    await user.click(await screen.findByText("Brake pads"));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Edit schedule")).toBeInTheDocument();
  });

  it("recalculates the schedule", async () => {
    const user = userEvent.setup();
    renderBusiness(<VehicleDetailsPage />);
    const toast = vi.spyOn(toaster, "create");
    await user.click(await screen.findByRole("button", { name: "Recalculate" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Recalculate" }));
    await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: "The schedule was recalculated.", type: "success" })));
    expect(await screen.findByText("Brake pads")).toBeInTheDocument();
  });

  it("edits a fact in place and opens the mileage pop-up from the mileage", async () => {
    const user = userEvent.setup();
    renderBusiness(<VehicleDetailsPage />);
    await user.click(await screen.findByRole("button", { name: /^Edit: Year/ }));
    await user.selectOptions(await screen.findByRole("combobox", { name: "Year" }), "2015");
    expect(await screen.findByRole("button", { name: "Edit: Year, 2015" }, { timeout: 4000 })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Edit: Current mileage/ }));
    expect(within(await screen.findByRole("dialog")).getByText("Edit mileage")).toBeInTheDocument();
  });

  it("asks for a new photo when the year changes, not when the body type does", async () => {
    // the car's missing photo was just asked for, so the page doesn't ask on its own
    localStorage.setItem("ccb-photo-asked", JSON.stringify({ "veh-1": Date.now() }));
    const generate = vi.spyOn(vehicleService, "generatePhoto");
    const user = userEvent.setup();
    renderBusiness(<VehicleDetailsPage />);

    await user.click(await screen.findByRole("button", { name: /^Edit: Body type/ }));
    const body = await screen.findByRole("combobox", { name: "Body type" });
    const other = [...(body as HTMLSelectElement).options].find((o) => !o.selected && o.value)!;
    await user.selectOptions(body, other.value);
    await screen.findByRole("button", { name: new RegExp(`^Edit: Body type, ${other.text}`) }, { timeout: 4000 });
    expect(generate).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /^Edit: Year/ }));
    // the cars are shared across tests, so pick a year the car doesn't have now
    const year = await screen.findByRole("combobox", { name: "Year" });
    const newYear = [...(year as HTMLSelectElement).options].find((o) => !o.selected && o.value)!.value;
    await user.selectOptions(year, newYear);
    await screen.findByRole("button", { name: `Edit: Year, ${newYear}` }, { timeout: 4000 });
    await waitFor(() => expect(generate).toHaveBeenCalledWith("veh-1"));
    generate.mockRestore();
    localStorage.clear();
  });

  it("says so when the car does not exist", async () => {
    open("nope");
    renderBusiness(<VehicleDetailsPage />);
    expect(await screen.findByText(/We couldn't find this car/)).toBeInTheDocument();
  });
});
