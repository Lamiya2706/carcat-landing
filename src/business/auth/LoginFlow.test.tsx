import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/http";
import { readSession } from "../session/session";
import { renderBusiness } from "../test/render";
import { AuthPage } from "./AuthPage";
import { loginApi } from "./login/loginApi";

vi.mock("./login/loginApi", () => ({
  loginApi: { login: vi.fn(), forgotPassword: vi.fn(), resendResetOtp: vi.fn(), verifyResetOtp: vi.fn(), resetPassword: vi.fn(), refresh: vi.fn() },
}));
const api = vi.mocked(loginApi);
const tokens = { accessToken: "access-jwt", refreshToken: "refresh-jwt", phoneNumber: "+994501112233" };
const sent = { message: "OTP sent", next: "VERIFY_OTP", resendAfterSeconds: 30 };

function openLogin() {
  renderBusiness(<AuthPage initialTab="login" />);
  return userEvent.setup();
}

describe("log in and reset with the login API", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    history.replaceState(null, "", "/business/login/");
  });

  it("logs in and keeps both tokens", async () => {
    api.login.mockResolvedValue(tokens);
    const user = openLogin();
    await user.type(screen.getByLabelText("Mobile number"), "501112233");
    await user.type(screen.getByLabelText("Enter your password"), "password1");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    await vi.waitFor(() => expect(readSession()).toMatchObject({ token: "access-jwt", refreshToken: "refresh-jwt", phone: "+994501112233" }));
    expect(api.login).toHaveBeenCalledWith("+994501112233", "password1", "en");
  });

  it("shows wrong credentials, then the lock countdown", async () => {
    api.login.mockRejectedValueOnce(new ApiError("INVALID_CREDENTIALS", 401, "x"));
    api.login.mockRejectedValueOnce(new ApiError("LOGIN_LOCKED", 429, "x", 300));
    const user = openLogin();
    await user.type(screen.getByLabelText("Mobile number"), "501112233");
    await user.type(screen.getByLabelText("Enter your password"), "password1");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Incorrect phone number or password.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Your account is temporarily locked. Try again in", { exact: false })).toHaveTextContent(/0(5:00|4:59)/);
    expect(screen.getByRole("button", { name: "Log in" })).toBeDisabled();
  });

  it("resets the password with an SMS code and signs in", async () => {
    api.forgotPassword.mockResolvedValue(sent);
    api.verifyResetOtp.mockResolvedValue({ resetToken: "reset-jwt" });
    api.resetPassword.mockResolvedValue(tokens);
    const user = openLogin();
    await user.click(screen.getByRole("button", { name: "Forgot password?" }));
    await user.type(screen.getByLabelText("Mobile number"), "501112233");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("heading", { name: "Verify your number" })).toBeInTheDocument();
    expect(api.forgotPassword).toHaveBeenCalledWith("+994501112233", "en");
    expect(screen.getByText("The code is valid for", { exact: false })).toHaveTextContent(/0(3:00|2:59)/);
    await user.type(screen.getByLabelText("Enter 6-digit code"), "123456");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("heading", { name: "Create a new password" })).toBeInTheDocument();
    expect(screen.getAllByLabelText(/password/i)).toHaveLength(1);
    await user.type(screen.getByLabelText("Enter new password"), "password2");
    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(await screen.findByRole("heading", { name: "Password updated!" })).toBeInTheDocument();
    expect(api.resetPassword).toHaveBeenCalledWith("reset-jwt", "password2");
    expect(readSession()).toMatchObject({ token: "access-jwt", refreshToken: "refresh-jwt" });
  });

  it("explains when the number has no account or an unfinished registration", async () => {
    api.forgotPassword.mockRejectedValueOnce(new ApiError("ACCOUNT_NOT_FOUND", 404, "x"));
    api.forgotPassword.mockRejectedValueOnce(new ApiError("ACCOUNT_NOT_ACTIVE", 403, "x"));
    const user = openLogin();
    await user.click(screen.getByRole("button", { name: "Forgot password?" }));
    await user.type(screen.getByLabelText("Mobile number"), "501112233");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("There is no business account for this number.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("Finish registration before logging in.")).toBeInTheDocument();
  });
});
