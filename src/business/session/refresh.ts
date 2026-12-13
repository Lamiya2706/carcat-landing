import { ApiError } from "../api/http";
import { loginApi, type LoginApi } from "../auth/login/loginApi";
import { sessionFromTokens } from "./fromTokens";
import { clearSession, readSession, saveSession, type Session } from "./session";

/** Refresh this long before the access token runs out. */
export const REFRESH_MARGIN_MS = 60_000;

let inFlight: Promise<Session | null> | null = null;

/**
 * The current session with an access token that is still good, refreshing it first when it is about to
 * run out. null when there is no session or the API no longer accepts the refresh token (the session is
 * then cleared). Network errors are thrown so callers can try again later. Parallel calls share one request.
 */
export function freshSession(api: LoginApi = loginApi, now = Date.now()): Promise<Session | null> {
  const session = readSession(now);
  if (!session) return Promise.resolve(null);
  const stillGood = !session.accessExpiresAt || session.accessExpiresAt - now > REFRESH_MARGIN_MS;
  if (stillGood || !session.refreshToken) return Promise.resolve(session);
  const refreshToken = session.refreshToken;

  inFlight ??= api
    .refresh(refreshToken)
    .then((tokens) => {
      const next = sessionFromTokens({ ...tokens, refreshToken: tokens.refreshToken ?? refreshToken }, session.phone, now, session);
      saveSession(next);
      return next;
    })
    .catch((error: unknown) => {
      // revoked, expired or not a business token: log in again
      if (error instanceof ApiError && error.status === 401) {
        clearSession();
        return null;
      }
      throw error;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/** Access token for an authenticated API call, or null when the person has to log in again. */
export async function getAccessToken(api: LoginApi = loginApi): Promise<string | null> {
  return (await freshSession(api))?.token ?? null;
}
