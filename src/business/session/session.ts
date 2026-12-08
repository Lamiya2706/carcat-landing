/**
 * The signed-in business session, kept in localStorage so it survives new tabs, links and restarts
 * until it expires or the person logs out. Replace the token with whatever the CarCat Business API
 * returns on login (and its expiry, if it gives one).
 */
export type Session = {
  token: string;
  phone: string;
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
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
