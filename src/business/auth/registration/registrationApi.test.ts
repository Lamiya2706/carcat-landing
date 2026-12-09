import { describe, expect, it, vi } from "vitest";
import { createHttpClient } from "../../api/http";
import { createRegistrationApi } from "./registrationApi";

function setup(body: unknown) {
  const fetchImpl = vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));
  const api = createRegistrationApi(createHttpClient("https://api.test", fetchImpl));
  const call = (i = 0) => {
    const [url, init] = fetchImpl.mock.calls[i] as unknown as [string, RequestInit];
    return { url, method: init.method, body: init.body ? JSON.parse(init.body as string) : undefined, headers: init.headers as Record<string, string> };
  };
  return { api, call };
}

describe("registration API", () => {
  it("looks up a taxpayer by tax number", async () => {
    const { api, call } = setup({ taxNumber: "4501786902", name: "Example LLC" });
    await expect(api.taxpayer("4501786902", "az")).resolves.toEqual({ taxNumber: "4501786902", name: "Example LLC" });
    expect(call()).toMatchObject({ url: "https://api.test/api/v1/business/taxpayer?taxNumber=4501786902", method: "GET" });
    expect(call().headers["Accept-Language"]).toBe("az");
  });

  it("registers with terms accepted and leaves out empty optional fields", async () => {
    const { api, call } = setup({ message: "OTP sent", next: "VERIFY_OTP", resendAfterSeconds: 30 });
    await expect(api.register({ phoneNumber: "+994501112233" }, "en")).resolves.toMatchObject({ resendAfterSeconds: 30 });
    expect(call()).toMatchObject({ url: "https://api.test/api/v1/business/register", method: "POST", body: { phoneNumber: "+994501112233", termsAccepted: true } });
    await api.register({ phoneNumber: "+994501112233", name: "Example LLC", taxNumber: "4501786902" });
    expect(call(1).body).toEqual({ phoneNumber: "+994501112233", termsAccepted: true, name: "Example LLC", taxNumber: "4501786902" });
  });

  it("resends and verifies the code", async () => {
    const resend = setup({ message: "OTP sent", next: "VERIFY_OTP", resendAfterSeconds: 30 });
    await resend.api.resendOtp("+994501112233");
    expect(resend.call()).toMatchObject({ url: "https://api.test/api/v1/business/otp/resend", body: { phoneNumber: "+994501112233" } });

    const verify = setup({ passwordSetupToken: "setup-jwt", next: "SET_PASSWORD", message: "ok" });
    await expect(verify.api.verifyOtp("+994501112233", "123456")).resolves.toMatchObject({ passwordSetupToken: "setup-jwt" });
    expect(verify.call()).toMatchObject({ url: "https://api.test/api/v1/business/otp/verify", body: { phoneNumber: "+994501112233", otp: "123456" } });
  });

  it("sets the password and returns the access token", async () => {
    const { api, call } = setup({
      accessToken: "access-jwt",
      refreshToken: null,
      role: "BUSINESS",
      message: "Account created",
      name: "Example LLC",
      surname: null,
      userId: 1,
      phoneNumber: "+994501112233",
      mustChangePassword: false,
    });
    await expect(api.setPassword("setup-jwt", "password1")).resolves.toMatchObject({ accessToken: "access-jwt", userId: 1 });
    expect(call()).toMatchObject({ url: "https://api.test/api/v1/business/password", body: { passwordSetupToken: "setup-jwt", password: "password1" } });
  });
});
