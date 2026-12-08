/**
 * The signed-in business session, kept in sessionStorage for this browser tab.
 * Replace the token with whatever the CarCat Business API returns on login.
 */
export type Session = { token: string; phone: string };

const KEY = "ccb-session";

export function readSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable: the session lasts until the page reloads */
  }
}

export function clearSession() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
