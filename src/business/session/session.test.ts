import { describe, expect, it } from "vitest";
import { clearSession, readSession, saveSession, SESSION_DAYS } from "./session";

describe("session", () => {
  it("stays signed in across tabs until it expires", () => {
    const now = Date.now();
    saveSession({ token: "t", phone: "+994705495589" }, now);
    expect(readSession(now + 1000)).toMatchObject({ token: "t" });
    expect(readSession(now + SESSION_DAYS * 86_400_000 + 1)).toBeNull();
    // an expired session is removed
    expect(localStorage.getItem("ccb-session")).toBeNull();
  });

  it("keeps the API's own expiry and clears on log out", () => {
    saveSession({ token: "t", phone: "p", expiresAt: 5_000 }, 0);
    expect(readSession(4_000)).not.toBeNull();
    expect(readSession(5_000)).toBeNull();
    saveSession({ token: "t", phone: "p" });
    clearSession();
    expect(readSession()).toBeNull();
  });
});
