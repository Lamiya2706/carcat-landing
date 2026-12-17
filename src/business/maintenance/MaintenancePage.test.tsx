import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { renderBusiness } from "../test/render";
import { MaintenancePage } from "./MaintenancePage";

const open = (query = "") => history.replaceState(null, "", `/business/maintenance/${query}`);
const card = (plate: string) => screen.getByRole("button", { name: `Toyota Camry, ${plate}` });

describe("MaintenancePage", () => {
  beforeEach(() => open());

  it("starts on the first car and shows its schedule", async () => {
    renderBusiness(<MaintenancePage />);
    expect(await screen.findByRole("heading", { name: "Maintenance" })).toBeInTheDocument();
    await waitFor(() => expect(card("10-ES-001")).toHaveAttribute("aria-pressed", "true"));
    expect(card("17-AB-002")).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("heading", { name: "Car schedule" })).toBeInTheDocument();
    expect(await screen.findByText("Brake pads")).toBeInTheDocument();
  });

  it("switches car from the carousel and remembers it in the address", async () => {
    const user = userEvent.setup();
    renderBusiness(<MaintenancePage />);
    await waitFor(() => expect(card("17-AB-002")).toBeInTheDocument());
    await user.click(card("17-AB-002"));
    expect(card("17-AB-002")).toHaveAttribute("aria-pressed", "true");
    expect(location.search).toBe("?id=veh-2");
    expect(await screen.findByText("Brake pads")).toBeInTheDocument();
  });

  it("switches car from the menu", async () => {
    const user = userEvent.setup();
    renderBusiness(<MaintenancePage />);
    await user.click(await screen.findByRole("button", { name: /Choose a car/ }));
    const item = await screen.findByRole("option", { name: /24-RT-003/ });
    await user.click(item);
    await waitFor(() => expect(card("24-RT-003")).toHaveAttribute("aria-pressed", "true"));
  });

  it("filters the car menu by model or plate", async () => {
    const user = userEvent.setup();
    renderBusiness(<MaintenancePage />);
    await user.click(await screen.findByRole("button", { name: /Choose a car/ }));
    await user.type(await screen.findByRole("searchbox", { name: "Search by model or plate" }), "24rt");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    expect(screen.getByRole("option", { name: /24-RT-003/ })).toBeInTheDocument();

    // after picking, the next open shows every car again
    await user.click(screen.getByRole("option", { name: /24-RT-003/ }));
    await user.click(screen.getByRole("button", { name: /Choose a car/ }));
    expect(await screen.findByRole("searchbox", { name: "Search by model or plate" })).toHaveValue("");
    expect(screen.getAllByRole("option").length).toBeGreaterThan(1);
  });

  it("opens Car details with Delete car, which asks first", async () => {
    const user = userEvent.setup();
    renderBusiness(<MaintenancePage />);
    await user.click(await screen.findByRole("button", { name: "Car details" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByLabelText("VIN number")).toBeDisabled();
    await user.click(within(dialog).getByRole("button", { name: "Delete car" }));
    expect(within(await screen.findByRole("alertdialog")).getByText("Delete this car?")).toBeInTheDocument();
  });

  it("opens on the car named in the address", async () => {
    open("?id=veh-3");
    renderBusiness(<MaintenancePage />);
    await waitFor(() => expect(card("24-RT-003")).toHaveAttribute("aria-pressed", "true"));
    const menu = screen.getByRole("button", { name: /Choose a car/ });
    expect(within(menu).getByText(/Toyota Camry/)).toBeInTheDocument();
    expect(menu).toHaveAccessibleName(/24-RT-003/);
  });
});
