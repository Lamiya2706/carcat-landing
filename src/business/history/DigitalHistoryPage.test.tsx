import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { renderBusiness } from "../test/render";
import { DigitalHistoryPage } from "./DigitalHistoryPage";

const open = (query = "") => history.replaceState(null, "", `/business/history/${query}`);

describe("DigitalHistoryPage", () => {
  beforeEach(() => open());

  it("shows the totals and the visits, the newest one open", async () => {
    renderBusiness(<DigitalHistoryPage />);
    expect(await screen.findByRole("heading", { name: "Digital history" })).toBeInTheDocument();
    const visits = await screen.findAllByRole("article");
    expect(visits).toHaveLength(6);
    expect(screen.getByText("Total cost").nextSibling).toHaveTextContent("1 294 ₼");
    expect(within(visits[0]).getByText("Hyper extra")).toBeVisible();
    expect(within(visits[0]).getByText("-50 ₼")).toBeInTheDocument();
    expect(within(visits[0]).getAllByText("524 ₼")).toHaveLength(2);
  });

  it("chooses one visit at a time and shows its invoice", async () => {
    const user = userEvent.setup();
    renderBusiness(<DigitalHistoryPage />);
    const radios = await screen.findAllByRole("radio");
    expect(radios[0]).toHaveAttribute("aria-checked", "true");
    expect(radios[3]).toHaveAttribute("aria-checked", "false");
    await user.click(radios[3]);
    expect(radios[3]).toHaveAttribute("aria-checked", "true");
    expect(radios[0]).toHaveAttribute("aria-checked", "false");
    const visits = screen.getAllByRole("article");
    expect(within(visits[3]).getByText("Total:")).toBeInTheDocument();
    expect(within(visits[0]).queryByText("Total:")).not.toBeInTheDocument();
  });

  it("shows the empty state for a car without services, with sharing turned off", async () => {
    open("?id=veh-4");
    renderBusiness(<DigitalHistoryPage />);
    expect(await screen.findByText("No service history yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Share QR code" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Book a service" })).toBeInTheDocument();
  });

  it("shares a QR code that expires in five minutes", async () => {
    const user = userEvent.setup();
    renderBusiness(<DigitalHistoryPage />);
    await screen.findAllByRole("article");
    await user.click(screen.getByRole("button", { name: "Share QR code" }));
    expect(await screen.findByText("Share digital history")).toBeInTheDocument();
    expect(await screen.findByTitle("QR code for this car's service history")).toBeInTheDocument();
    expect(screen.getByText(/Link expires in 0[45]:\d\d/)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "JPG" }));
    expect(screen.getByRole("radio", { name: "JPG" })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByText("Share digital history")).not.toBeInTheDocument());
  });
});
