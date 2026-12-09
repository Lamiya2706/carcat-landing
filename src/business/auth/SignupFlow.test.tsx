import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/http";
import { readSession } from "../session/session";
import { renderBusiness } from "../test/render";
import { AuthPage } from "./AuthPage";
import { registrationApi } from "./registration/registrationApi";

vi.mock("./registration/registrationApi", () => ({
  registrationApi: { taxpayer: vi.fn(), register: vi.fn(), resendOtp: vi.fn(), verifyOtp: vi.fn(), setPassword: vi.fn() },
}));
const api = vi.mocked(registrationApi);
const sent = { message: "OTP sent", next: "VERIFY_OTP", resendAfterSeconds: 30 };

async function fillSignup(user: ReturnType<typeof userEvent.setup>) {
  renderBusiness(<AuthPage initialTab="signup" />);
  await user.type(screen.getByLabelText("Mobile number"), "501112233");
  await user.click(screen.getByRole("checkbox"));
}

describe("sign up with the registration API", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    history.replaceState(null, "", "/business/signup/");
  });

  it("looks up the TIN, registers, verifies the code and creates the account", async () => {
    const user = userEvent.setup();
    api.taxpayer.mockResolvedValue({ taxNumber: "4501786902", name: "Example LLC" });
    api.register.mockResolvedValue(sent);
    api.verifyOtp.mockResolvedValue({ passwordSetupToken: "setup-jwt", next: "SET_PASSWORD", message: "ok" });
    api.setPassword.mockResolvedValue({ accessToken: "access-jwt", phoneNumber: "+994501112233", role: "BUSINESS" });

    await fillSignup(user);
    await user.type(screen.getByLabelText("TIN, optional"), "4501786902");
    await waitFor(() => expect(screen.getByLabelText("Company name, optional")).toHaveValue("Example LLC"));
    expect(screen.getByText("Registered as Example LLC")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(await screen.findByRole("heading", { name: "Verify your number" })).toBeInTheDocument();
    expect(api.register).toHaveBeenCalledWith({ phoneNumber: "+994501112233", taxNumber: "4501786902", name: "Example LLC" }, "en");
    expect(screen.getByText("The code is valid for", { exact: false })).toHaveTextContent(/0(3:00|2:59)/);
    expect(screen.getByText("Resend code in", { exact: false })).toHaveTextContent(/00:(30|29)/);
    expect(screen.queryByText(/Test mode/)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Enter 6-digit code"), "123456");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("heading", { name: "Create a password" })).toBeInTheDocument();
    expect(api.verifyOtp).toHaveBeenCalledWith("+994501112233", "123456", "en");

    await user.type(screen.getByLabelText("Enter your password"), "password1");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("heading", { name: "Account created!" })).toBeInTheDocument();
    expect(api.setPassword).toHaveBeenCalledWith("setup-jwt", "password1");
    expect(readSession()).toMatchObject({ token: "access-jwt", phone: "+994501112233" });
  });

  it("checks the TIN before calling the API", async () => {
    const user = userEvent.setup();
    await fillSignup(user);
    await user.type(screen.getByLabelText("TIN, optional"), "4501786903");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(await screen.findByText("The TIN must end with 1 or 2.")).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
  });

  it("shows when the number already has an account", async () => {
    const user = userEvent.setup();
    api.register.mockRejectedValue(new ApiError("ACCOUNT_EXISTS", 409, "exists"));
    await fillSignup(user);
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(await screen.findByText("This number already has a business account. Log in instead.")).toBeInTheDocument();
  });

  it("shows a wrong code, then the lock countdown from the API", async () => {
    const user = userEvent.setup();
    api.register.mockResolvedValue(sent);
    api.verifyOtp.mockRejectedValueOnce(new ApiError("OTP_INCORRECT", 401, "wrong"));
    api.verifyOtp.mockRejectedValueOnce(new ApiError("OTP_VERIFY_LOCKED", 429, "locked", 600));
    await fillSignup(user);
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    const code = await screen.findByLabelText("Enter 6-digit code");

    await user.type(code, "111111");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("That code is not right. Check the SMS and try again.")).toBeInTheDocument();

    await user.clear(code);
    await user.type(code, "222222");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("heading", { name: "Verification restricted" })).toBeInTheDocument();
    expect(screen.getByText(/^(10:00|09:59)$/)).toBeInTheDocument();
  });

  it("goes back to the code when the password token has expired", async () => {
    const user = userEvent.setup();
    api.register.mockResolvedValue(sent);
    api.verifyOtp.mockResolvedValue({ passwordSetupToken: "setup-jwt" });
    api.setPassword.mockRejectedValue(new ApiError("AUTH_TOKEN_EXPIRED", 401, "expired"));
    await fillSignup(user);
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    await user.type(await screen.findByLabelText("Enter 6-digit code"), "123456");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.type(await screen.findByLabelText("Enter your password"), "password1");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("heading", { name: "Verify your number" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Your verification has expired. Request a new code and verify your number again.");
    expect(screen.getByRole("button", { name: "Resend code" })).toBeInTheDocument();
  });
});
