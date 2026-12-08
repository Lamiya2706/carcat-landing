import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderBusiness } from "../../test/render";
import { ServiceProgressBar } from "./ServiceProgressBar";

describe("ServiceProgressBar", () => {
  it("shows what is left and used, and exposes it as a meter", () => {
    renderBusiness(<ServiceProgressBar progress={{ left: 0.75, tone: "success" }} />);
    expect(screen.getByText("Left: 75%")).toBeInTheDocument();
    expect(screen.getByText("Used: 25%")).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "Service interval left" })).toHaveAttribute("aria-valuenow", "75");
  });
});
