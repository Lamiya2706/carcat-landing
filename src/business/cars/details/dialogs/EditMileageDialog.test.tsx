import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderBusiness } from "../../../test/render";
import { EditMileageDialog } from "./EditMileageDialog";

describe("EditMileageDialog", () => {
  it("refuses a lower mileage and saves a higher one", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    renderBusiness(<EditMileageDialog currentKm={125_600} onClose={onClose} onSave={onSave} />);

    const input = await screen.findByLabelText("Current mileage (km)");
    await user.type(input, "100");
    await user.click(screen.getByRole("button", { name: "Save mileage" }));
    expect(await screen.findByText(/The mileage can't go down\. It is now 125,600 km\./)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, "131,250");
    await user.click(screen.getByRole("button", { name: "Save mileage" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(131_250));
    expect(onClose).toHaveBeenCalled();
  });

  it("asks before throwing away a typed mileage", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderBusiness(<EditMileageDialog currentKm={1000} onClose={onClose} onSave={vi.fn()} />);
    await user.type(await screen.findByLabelText("Current mileage (km)"), "2000");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(await screen.findByText("Discard changes?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(onClose).toHaveBeenCalled();
  });
});
