import { describe, expect, it } from "vitest";
import { ApiError, NetworkError } from "../api/http";
import { describeAuthError } from "./authErrors";

const api = (code: string, status = 400, seconds?: number) => new ApiError(code, status, "server text", seconds);

describe("describeAuthError", () => {
  it("puts phone and code problems on their fields", () => {
    expect(describeAuthError(api("ACCOUNT_EXISTS", 409))).toMatchObject({ field: "phone", message: "This number already has a business account. Log in instead." });
    expect(describeAuthError(api("INVALID_PHONE"))).toMatchObject({ field: "phone" });
    expect(describeAuthError(api("OTP_INCORRECT", 401))).toMatchObject({ field: "code" });
    expect(describeAuthError(api("OTP_EXPIRED"))).toMatchObject({ field: "code", message: "This code has expired. Request a new one." });
  });

  it("turns locks and cooldowns into countdowns", () => {
    expect(describeAuthError(api("OTP_VERIFY_LOCKED", 429, 590))).toMatchObject({ lockSeconds: 590 });
    expect(describeAuthError(api("OTP_VERIFY_LOCKED", 429))).toMatchObject({ lockSeconds: 600 });
    expect(describeAuthError(api("OTP_RESEND_COOLDOWN", 429, 18))).toMatchObject({ cooldownSeconds: 18 });
  });

  it("asks to verify again when the password token is gone", () => {
    expect(describeAuthError(api("AUTH_TOKEN_EXPIRED", 401))).toMatchObject({ reverify: true });
    expect(describeAuthError(api("INVALID_TOKEN", 401))).toMatchObject({ reverify: true });
  });

  it("falls back for network trouble and unknown errors", () => {
    expect(describeAuthError(new NetworkError())).toMatchObject({ message: "Couldn't reach the server. Check your connection and try again." });
    expect(describeAuthError(api("SOMETHING_NEW", 500))).toMatchObject({ message: "Something went wrong. Please try again." });
    expect(describeAuthError(new Error("boom"))).toMatchObject({ message: "Something went wrong. Please try again." });
  });

  it("maps the login contract's errors", () => {
    expect(describeAuthError(api("INVALID_CREDENTIALS", 401))).toMatchObject({ field: "", message: "Incorrect phone number or password." });
    expect(describeAuthError(api("LOGIN_LOCKED", 429, 300))).toMatchObject({ loginLockSeconds: 300 });
    expect(describeAuthError(api("ACCOUNT_NOT_FOUND", 404))).toMatchObject({ field: "phone", message: "There is no business account for this number." });
    expect(describeAuthError(api("ACCOUNT_NOT_ACTIVE", 403))).toMatchObject({ field: "phone", message: "Finish registration before logging in." });
  });
});
