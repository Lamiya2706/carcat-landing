import { describe, expect, it, vi } from "vitest";
import { createHttpClient } from "../../api/http";
import { createLoginApi } from "./loginApi";

const tokens = { accessToken: "access", refreshToken: "refresh", role: "BUSINESS", name: "Example LLC", surname: null, userId: 1, phoneNumber: "+994501112233", mustChangePassword: false };

function setup(body: unknown) {
  const fetchImpl = vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));
  const api = createLoginApi(createHttpClient("https://api.test", fetchImpl));
  const call = () => {
    const [url, init] = fetchImpl.mock.calls[fetchImpl.mock.calls.length - 1] as unknown as [string, RequestInit];
    return { url, method: init.method, body: init.body ? JSON.parse(init.body as string) : undefined, headers: init.headers as Record<string, string> };
  };
  return { api, call };
}

describe("login API", () => {
  it("logs in with phone and password", async () => {
    const { api, call } = setup(tokens);
    await expect(api.login("+994501112233", "password1", "en")).resolves.toMatchObject({ accessToken: "access", refreshToken: "refresh" });
    expect(call()).toMatchObject({ url: "https://api.test/api/v1/business/login", method: "POST", body: { phoneNumber: "+994501112233", password: "password1" } });
    expect(call().headers.Authorization).toBeUndefined();
  });

  it("runs forgot password: send, resend, verify, reset", async () => {
    const sent = setup({ message: "OTP sent", next: "VERIFY_OTP", resendAfterSeconds: 30 });
    await sent.api.forgotPassword("+994501112233");
    expect(sent.call()).toMatchObject({ url: "https://api.test/api/v1/business/password/forgot", body: { phoneNumber: "+994501112233" } });
    await sent.api.resendResetOtp("+994501112233");
    expect(sent.call().url).toBe("https://api.test/api/v1/business/password/otp/resend");

    const verify = setup({ resetToken: "reset-jwt", next: "RESET_PASSWORD" });
    await expect(verify.api.verifyResetOtp("+994501112233", "123456")).resolves.toMatchObject({ resetToken: "reset-jwt" });
    expect(verify.call()).toMatchObject({ url: "https://api.test/api/v1/business/password/otp/verify", body: { phoneNumber: "+994501112233", otp: "123456" } });

    const reset = setup(tokens);
    await reset.api.resetPassword("reset-jwt", "password2");
    expect(reset.call()).toMatchObject({ url: "https://api.test/api/v1/business/password/reset", body: { resetToken: "reset-jwt", password: "password2" } });
  });

  it("refreshes with the refresh token as a bearer token and no body", async () => {
    const { api, call } = setup(tokens);
    await api.refresh("refresh", "az");
    expect(call()).toMatchObject({ url: "https://api.test/api/v1/business/refresh", method: "POST", body: undefined });
    expect(call().headers).toMatchObject({ Authorization: "Bearer refresh", "Accept-Language": "az" });
  });
});
