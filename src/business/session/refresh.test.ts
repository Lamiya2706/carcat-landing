import { describe, expect, it, vi } from "vitest";
import { ApiError, NetworkError } from "../api/http";
import type { LoginApi } from "../auth/login/loginApi";
import { ACCESS_TOKEN_MINUTES, sessionFromTokens } from "./fromTokens";
import { freshSession, getAccessToken } from "./refresh";
import { readSession, saveSession } from "./session";

const MIN = 60_000;
const apiWith = (refresh: LoginApi["refresh"]) => ({ refresh: vi.fn(refresh) }) as unknown as LoginApi & { refresh: ReturnType<typeof vi.fn> };

describe("sessionFromTokens", () => {
  it("keeps the business user id from the answer, or from the previous session", () => {
    expect(sessionFromTokens({ accessToken: "a", userId: 9 }, "+994700000000", 0).userId).toBe(9);
    const previous = { token: "old", phone: "+994700000000", userId: 9 };
    expect(sessionFromTokens({ accessToken: "a" }, "+994700000000", 0, previous).userId).toBe(9);
  });

  it("keeps both tokens and their lifetimes", () => {
    const s = sessionFromTokens({ accessToken: "a", refreshToken: "r", phoneNumber: "+994501112233" }, "+994700000000", 0);
    expect(s).toMatchObject({ token: "a", refreshToken: "r", phone: "+994501112233", accessExpiresAt: ACCESS_TOKEN_MINUTES * MIN });
    expect(s.expiresAt).toBe(365 * 86_400_000);
  });
  it("ends the session with the access token when there is no refresh token", () => {
    const s = sessionFromTokens({ accessToken: "a", refreshToken: null }, "+994700000000", 0);
    expect(s).toMatchObject({ phone: "+994700000000", refreshToken: undefined, expiresAt: 15 * MIN });
  });
});

describe("freshSession", () => {
  const now = Date.now();
  const store = (accessLeftMs: number) =>
    saveSession({ token: "old", refreshToken: "r", phone: "+994501112233", accessExpiresAt: now + accessLeftMs, expiresAt: now + 86_400_000 });

  it("keeps a token that is still good", async () => {
    store(10 * MIN);
    const api = apiWith(async () => ({ accessToken: "new" }));
    expect(await freshSession(api, now)).toMatchObject({ token: "old" });
    expect(api.refresh).not.toHaveBeenCalled();
  });

  it("refreshes a token that is about to run out, once for parallel calls", async () => {
    store(30_000);
    const api = apiWith(async () => ({ accessToken: "new", refreshToken: "r" }));
    const [a, b] = await Promise.all([freshSession(api, now), freshSession(api, now)]);
    expect(api.refresh).toHaveBeenCalledTimes(1);
    expect(api.refresh).toHaveBeenCalledWith("r");
    expect(a?.token).toBe("new");
    expect(b?.token).toBe("new");
    expect(readSession()).toMatchObject({ token: "new", refreshToken: "r" });
  });

  it("logs out when the refresh token is no longer accepted", async () => {
    store(-MIN);
    const api = apiWith(async () => {
      throw new ApiError("REFRESH_TOKEN_NOT_FOUND", 401, "Token not found.");
    });
    expect(await getAccessToken(api)).toBeNull();
    expect(readSession()).toBeNull();
  });

  it("keeps the session when the network fails", async () => {
    store(-MIN);
    const api = apiWith(async () => {
      throw new NetworkError();
    });
    await expect(freshSession(api, now)).rejects.toBeInstanceOf(NetworkError);
    expect(readSession()).not.toBeNull();
  });
});
