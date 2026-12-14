import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { renderBusiness } from "../../test/render";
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
    const more = await screen.findByRole("button", { name: "More actions: Battery" });
    await user.click(more);
    await user.click(await screen.findByRole("menuitem", { name: "Hide" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Show details" })).toBeInTheDocument());
  });

  it("deletes a schedule after confirming", async () => {
    const user = userEvent.setup();
    open("veh-5");
    renderBusiness(<VehicleDetailsPage />);
    await user.click(await screen.findByRole("button", { name: "More actions: Engine oil" }));
    await user.click(await screen.findByRole("menuitem", { name: "Delete schedule" }));
    expect(await screen.findByText("Delete schedule?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Yes, delete" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Add schedule: Engine oil" })).toBeInTheDocument());
  });

  it("says so when the car does not exist", async () => {
    open("nope");
    renderBusiness(<VehicleDetailsPage />);
    expect(await screen.findByText(/We couldn't find this car/)).toBeInTheDocument();
  });
});
