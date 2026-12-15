import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { renderBusiness } from "../test/render";
import { SettingsPage } from "./SettingsPage";

const open = (query = "") => history.replaceState(null, "", `/business/settings/${query}`);

describe("SettingsPage", () => {
  beforeEach(() => open());

  it("shows the profile with the phone locked and the verify banner", async () => {
    renderBusiness(<SettingsPage />);
    expect(await screen.findByRole("heading", { name: "Settings" })).toBeInTheDocument();
    expect(await screen.findByText("Verify your identity")).toBeInTheDocument();
    expect(await screen.findByLabelText("Phone number")).toBeDisabled();
    expect(screen.getByLabelText("Email")).toHaveValue("esalmanov949@gmail.com");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("checks the TIN and saves the profile", async () => {
    const user = userEvent.setup();
    renderBusiness(<SettingsPage />);
    await user.type(await screen.findByLabelText("Company name"), "CarCat Fleet");
    await user.type(screen.getByLabelText("TIN"), "12345");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("The TIN has 10 digits.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("TIN"), "67890");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled());
    expect(screen.queryByText("The TIN has 10 digits.")).not.toBeInTheDocument();
  });

  it("uploads a profile photo on save and removes it", async () => {
    const user = userEvent.setup();
    renderBusiness(<SettingsPage />);
    const photo = new File(["img"], "logo.png", { type: "image/png" });
    await user.upload(await screen.findByTestId("photo-input"), photo);
    expect(screen.getByRole("button", { name: "Undo photo change" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    const remove = await screen.findByRole("button", { name: "Remove photo" });
    expect(screen.getByRole("img", { name: "Company photo" })).toBeInTheDocument();
    await user.click(remove);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Remove photo" })).not.toBeInTheDocument());
    expect(screen.queryByRole("img", { name: "Company photo" })).not.toBeInTheDocument();
  });

  it("switches sections and keeps the section in the address", async () => {
    const user = userEvent.setup();
    renderBusiness(<SettingsPage />);
    await user.click(await screen.findByRole("button", { name: "Terms and conditions" }));
    expect(screen.getByRole("heading", { name: "Terms of Service" })).toBeInTheDocument();
    expect(location.search).toBe("?tab=terms");
    await user.click(screen.getByRole("button", { name: "I understand" }));
    expect(await screen.findByLabelText("Company name")).toBeInTheDocument();
    expect(location.search).toBe("");
  });

  it("changes the language with Apply", async () => {
    const user = userEvent.setup();
    open("?tab=language");
    renderBusiness(<SettingsPage />);
    const az = await screen.findByRole("radio", { name: /Azərbaycan/ });
    expect(screen.getByRole("radio", { name: /English/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: /Русский/ })).toHaveAttribute("aria-disabled", "true");
    await user.click(az);
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(await screen.findByRole("heading", { name: "Ayarlar" })).toBeInTheDocument();
  });

  it("needs a rating before sending feedback", async () => {
    const user = userEvent.setup();
    open("?tab=feedback");
    renderBusiness(<SettingsPage />);
    await user.click(await screen.findByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Choose a rating.")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "4 — Great!" }));
    expect(screen.getByText("Great! 👍")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(screen.getByRole("radio", { name: "4 — Great!" })).toHaveAttribute("aria-checked", "false"));
  });

  it("uploads a file for a support request and rejects the wrong kind", async () => {
    const user = userEvent.setup();
    open("?tab=support");
    renderBusiness(<SettingsPage />);
    const input = await screen.findByTestId("attachments-input");
    fireEvent.change(input, { target: { files: [new File(["x"], "notes.pdf", { type: "application/pdf" })] } });
    expect(await screen.findByText(/notes.pdf: Use a JPG, PNG, JPEG or MP4 file./)).toBeInTheDocument();
    fireEvent.change(input, { target: { files: [new File(["x"], "dent.jpg", { type: "image/jpeg" })] } });
    expect(await screen.findByRole("button", { name: "Remove dent.jpg" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findAllByText("This field is required.")).toHaveLength(2);
    await user.type(screen.getByLabelText("Issue detail"), "Broken");
    expect(await screen.findByText("Tell us a little more (at least 10 characters).")).toBeInTheDocument();
  });

  it("asks before logging out", async () => {
    const user = userEvent.setup();
    renderBusiness(<SettingsPage />);
    await user.click(await screen.findByRole("button", { name: "Log out" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText("Are you sure you want to sign out of your account?")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(dialog).toHaveAttribute("data-state", "closed"));
    expect(location.pathname).toBe("/business/settings/");
  });
});
