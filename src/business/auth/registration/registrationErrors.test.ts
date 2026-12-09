import { describe, expect, it } from "vitest";
import { ApiError, NetworkError } from "../../api/http";
import { describeRegistrationError } from "./registrationErrors";

const api = (code: string, status = 400, seconds?: number) => new ApiError(code, status, "server text", seconds);

describe("describeRegistrationError", () => {
  it("puts phone and code problems on their fields", () => {
    expect(describeRegistrationError(api("ACCOUNT_EXISTS", 409))).toMatchObject({ field: "phone", message: "This number already has a business account. Log in instead." });
    expect(describeRegistrationError(api("INVALID_PHONE"))).toMatchObject({ field: "phone" });
    expect(describeRegistrationError(api("OTP_INCORRECT", 401))).toMatchObject({ field: "code" });
    expect(describeRegistrationError(api("OTP_EXPIRED"))).toMatchObject({ field: "code", message: "This code has expired. Request a new one." });
  });

  it("turns locks and cooldowns into countdowns", () => {
    expect(describeRegistrationError(api("OTP_VERIFY_LOCKED", 429, 590))).toMatchObject({ lockSeconds: 590 });
    expect(describeRegistrationError(api("OTP_VERIFY_LOCKED", 429))).toMatchObject({ lockSeconds: 600 });
    expect(describeRegistrationError(api("OTP_RESEND_COOLDOWN", 429, 18))).toMatchObject({ cooldownSeconds: 18 });
  });

  it("asks to verify again when the password token is gone", () => {
    expect(describeRegistrationError(api("AUTH_TOKEN_EXPIRED", 401))).toMatchObject({ reverify: true });
    expect(describeRegistrationError(api("INVALID_TOKEN", 401))).toMatchObject({ reverify: true });
  });

  it("falls back for network trouble and unknown errors", () => {
    expect(describeRegistrationError(new NetworkError())).toMatchObject({ message: "Couldn't reach the server. Check your connection and try again." });
    expect(describeRegistrationError(api("SOMETHING_NEW", 500))).toMatchObject({ message: "Something went wrong. Please try again." });
    expect(describeRegistrationError(new Error("boom"))).toMatchObject({ message: "Something went wrong. Please try again." });
  });
});
