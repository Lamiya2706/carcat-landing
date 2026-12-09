import type { AuthTokens } from "../auth/authResponse";
import type { Session } from "./session";
import { tokenExpiry } from "./tokenExpiry";

/** Contract lifetimes, used when a token carries no readable exp. */
export const ACCESS_TOKEN_MINUTES = 15;
export const REFRESH_TOKEN_DAYS = 365;

/** The session to store for an API answer with tokens (login, reset, refresh, sign up). */
export function sessionFromTokens(tokens: AuthTokens, phone: string, now = Date.now()): Session {
  const accessExpiresAt = tokenExpiry(tokens.accessToken) ?? now + ACCESS_TOKEN_MINUTES * 60_000;
  const refreshToken = tokens.refreshToken ?? undefined;
  return {
    token: tokens.accessToken,
    refreshToken,
    phone: tokens.phoneNumber ?? phone,
    accessExpiresAt,
    // without a refresh token the session ends with the access token
    expiresAt: refreshToken ? (tokenExpiry(refreshToken) ?? now + REFRESH_TOKEN_DAYS * 86_400_000) : accessExpiresAt,
  };
}
