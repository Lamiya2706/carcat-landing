/**
 * The signed-in business session, kept in localStorage so it survives new tabs, links and restarts
 * until it expires or the person logs out. `token` is the API access token (15 minutes); the refresh
 * token (1 year) gets a new one, see refresh.ts.
 */
import { forgetAllPhotos } from "../cars/photo/photoCache";

export type Session = {
  /** API access token. */
  token: string;
  /** Exchanged for a new access token when it runs out. Absent right after sign up. */
  refreshToken?: string;
  phone: string;
  /** Business user id from the API's auth answer; sent as X-Business-User-Id. */
  userId?: number;
  /** Epoch ms when the access token runs out. */
  accessExpiresAt?: number;
  /** Epoch ms after which the person has to log in again. */
  expiresAt?: number;
};

const KEY = "ccb-session";
/** How long a login lasts when the API does not say. */
export const SESSION_DAYS = 30;

export function readSession(now = Date.now()): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Session;
    if (!session.token || (session.expiresAt && session.expiresAt <= now)) {
      localStorage.removeItem(KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession(session: Session, now = Date.now()) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ expiresAt: now + SESSION_DAYS * 86_400_000, ...session }));
  } catch {
    /* storage unavailable: the session lasts until the page reloads */
  }
}

export function clearSession() {
  forgetAllPhotos();
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
