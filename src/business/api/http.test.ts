import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ApiError, createHttpClient, NetworkError } from "./http";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const schema = z.object({ ok: z.boolean() });

describe("createHttpClient", () => {
  it("sends JSON with the language and parses the answer", async () => {
    const fetchImpl = vi.fn(async () => json(200, { ok: true }));
    const http = createHttpClient("https://api.test/server", fetchImpl);
    await expect(http("/things", { method: "POST", body: { a: 1 }, lang: "en", query: { q: "x", skip: undefined }, schema })).resolves.toEqual({ ok: true });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.test/server/things?q=x");
    expect(init.method).toBe("POST");
    expect(init.body).toBe('{"a":1}');
    expect(init.headers).toMatchObject({ "Content-Type": "application/json", "Accept-Language": "en" });
  });

  it("turns the error body into an ApiError with the code and seconds left", async () => {
    const http = createHttpClient("https://api.test", async () =>
      json(429, { error: "OTP_VERIFY_LOCKED", message: "Locked", status: 429, lockedUntil: "2026-12-09T14:10:00", remainingSeconds: 600, retryAfter: 600 }),
    );
    const error = await http("/x", { schema }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ code: "OTP_VERIFY_LOCKED", status: 429, message: "Locked", remainingSeconds: 600 });
  });

  it("reports an unreadable answer and a failed request", async () => {
    const odd = createHttpClient("https://api.test", async () => new Response("<html>", { status: 502 }));
    await expect(odd("/x", { schema })).rejects.toMatchObject({ code: "UNEXPECTED_RESPONSE", status: 502 });
    const wrongShape = createHttpClient("https://api.test", async () => json(200, { nope: 1 }));
    await expect(wrongShape("/x", { schema })).rejects.toMatchObject({ code: "UNEXPECTED_RESPONSE" });
    const offline = createHttpClient("https://api.test", async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(offline("/x", { schema })).rejects.toBeInstanceOf(NetworkError);
  });
});
