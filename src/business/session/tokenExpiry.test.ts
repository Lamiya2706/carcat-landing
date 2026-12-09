import { describe, expect, it } from "vitest";
import { tokenExpiry } from "./tokenExpiry";

const jwt = (payload: object) => `h.${btoa(JSON.stringify(payload)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_")}.s`;

describe("tokenExpiry", () => {
  it("reads the exp claim in ms", () => {
    expect(tokenExpiry(jwt({ sub: "1", exp: 1_800_000_000 }))).toBe(1_800_000_000_000);
  });
  it("gives undefined for tokens without a readable exp", () => {
    expect(tokenExpiry(jwt({ sub: "1" }))).toBeUndefined();
    expect(tokenExpiry("not-a-jwt")).toBeUndefined();
    expect(tokenExpiry("a.%%%.c")).toBeUndefined();
  });
});
