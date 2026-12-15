import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderBusiness } from "../test/render";
import { createMockVehicleService } from "./mockVehicleService";
import { VehicleTable } from "./VehicleTable";

describe("VehicleTable", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("opens the car when its row is clicked", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    const { items } = await createMockVehicleService().listVehicles({ search: "", page: 1, pageSize: 2 });
    renderBusiness(<VehicleTable vehicles={items} detailsHref={(v) => `/details/?id=${v.id}`} />);
    await userEvent.setup().click(screen.getByText(items[0].plate));
    expect(assign).toHaveBeenCalledWith(`/details/?id=${items[0].id}`);
  });
});
