import { describe, expect, it, vi } from "vitest";
import { createHttpClient } from "../../api/http";
import { createCarApi } from "./carApi";

const auth = { token: "tok", phone: "+994501234567", userId: 42, lang: "en" as const };

function setup(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
  const api = createCarApi(createHttpClient("https://api.test", fetchMock as unknown as typeof fetch));
  const call = () => {
    const [url, init] = fetchMock.mock.calls[0] as unknown as [URL | string, RequestInit];
    return { url: String(url), init, headers: init.headers as Record<string, string> };
  };
  return { api, call };
}

describe("car API", () => {
  it("sends the token and phone number with car calls", async () => {
    const { api, call } = setup(200, [{ carId: 1, vin: "JTDBR32E720123456" }]);
    const cars = await api.list(auth);
    expect(cars).toHaveLength(1);
    const { url, headers } = call();
    expect(url).toBe("https://api.test/api/v1/business/car/list");
    expect(headers.Authorization).toBe("Bearer tok");
    expect(headers.phoneNumber).toBe("+994501234567");
    expect(headers["X-Business-User-Id"]).toBe("42");
  });

  it("leaves the phone number off catalogue calls", async () => {
    const { api, call } = setup(200, [{ colorId: 1, color: "Black", hex: "#000" }]);
    await api.colors(auth);
    expect(call().headers.phoneNumber).toBeUndefined();
    expect(call().headers["X-Business-User-Id"]).toBe("42");
  });

  it("checks a VIN with a query parameter", async () => {
    const { api, call } = setup(200, { vin: "JTDBR32E720123456", brand: "Toyota" });
    await api.checkVin("JTDBR32E720123456", auth);
    expect(call().url).toBe("https://api.test/api/v1/business/car/check/vin?vin=JTDBR32E720123456");
  });

  it("updates mileage with PUT and a JSON body", async () => {
    const { api, call } = setup(200, { carId: 1, vin: "V", mileage: 5000 });
    await api.updateMileage("V", 5000, auth);
    const { url, init } = call();
    expect(url).toBe("https://api.test/api/v1/business/car/mileage");
    expect(init.method).toBe("PUT");
    expect(JSON.parse(String(init.body))).toEqual({ vin: "V", mileage: 5000 });
  });

  it("turns an error body into an ApiError", async () => {
    const { api } = setup(409, { error: "Conflict", message: "A car with this VIN code already exists", status: 409 });
    await expect(api.add({ vin: "V", plateNumber: "1", engineTypeId: 1, mileage: 0 }, auth)).rejects.toMatchObject({
      status: 409,
      message: "A car with this VIN code already exists",
    });
  });
});
