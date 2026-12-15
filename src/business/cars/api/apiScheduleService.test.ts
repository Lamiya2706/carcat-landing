import { describe, expect, it, vi } from "vitest";
import { createBlobClient, createHttpClient } from "../../api/http";
import { createApiScheduleService } from "./apiScheduleService";
import { createMaintenanceApi } from "./maintenanceApi";

vi.mock("../../session/refresh", () => ({ getAccessToken: async () => "tok" }));
vi.mock("../../session/session", () => ({ readSession: () => ({ token: "tok", phone: "+994501112233", userId: 1 }), clearSession: () => {} }));

const schedule = (status = "CREATED") => ({
  carId: 12,
  vin: "WVWZZZ3CZWE123456",
  responseList: [
    {
      percentageId: 44,
      serviceName: "Oil",
      intervalKm: 10000,
      intervalMonth: 12,
      lastServiceKm: 40000,
      lastServiceDate: "01 Jun, 2026",
      nextServiceKm: 50000,
      nextServiceDate: "01 Jun, 2027",
      status,
      editable: true,
    },
  ],
});

/** A schedule service whose fetch answers with the schedule (or the edited line) and records each request. */
function setup(status?: string) {
  const calls: { url: string; method: string; headers: Record<string, string>; body?: unknown }[] = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push({ url, method: init.method ?? "GET", headers: init.headers as Record<string, string>, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const body = init.method === "PUT" && !url.endsWith("/calculate") ? schedule(status).responseList[0] : schedule(status);
    return new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
  const api = createMaintenanceApi(createHttpClient("https://api.test", fetchImpl), createBlobClient("https://api.test", fetchImpl));
  return { calls, service: createApiScheduleService({ mileageOf: async () => 44_000 }, api) };
}

describe("API schedule service", () => {
  it("reads the schedule in English with the phone number and no business user id header", async () => {
    const { calls, service } = setup();
    const s = await service.getSchedule("12");
    expect(s.items[0]).toMatchObject({ id: "44", last: { date: "2026-06-01", km: 40000 } });
    expect(calls[0].url).toBe("https://api.test/api/v1/business/car/12/maintenance");
    expect(calls[0].headers).toMatchObject({ phoneNumber: "+994501112233", "Accept-Language": "en", Authorization: "Bearer tok" });
    expect(calls[0].headers).not.toHaveProperty("X-Business-User-Id");
  });

  it("adds a schedule with the next service worked out from the line's interval", async () => {
    const { calls, service } = setup();
    await service.getSchedule("12");
    await service.addSchedule("12", "44", { last: { date: "2026-03-10", km: 30000 } });
    const put = calls.find((c) => c.method === "PUT")!;
    expect(put.url).toBe("https://api.test/api/v1/business/car/12/maintenance/44");
    expect(put.body).toEqual({ lastServiceDate: "2026-03-10", lastServiceKm: 30000, nextServiceDate: "2027-03-10", nextServiceKm: 40000 });
  });

  it("leaves a partner's last service out of an edit", async () => {
    const { calls, service } = setup("EDITED_BY_PARTNER");
    await service.getSchedule("12");
    await service.editSchedule("12", "44", { last: { date: "2026-06-01", km: 40000 }, next: { date: "2027-01-01", km: 52000 } });
    expect(calls.find((c) => c.method === "PUT")!.body).toEqual({ nextServiceDate: "2027-01-01", nextServiceKm: 52000 });
  });

  it("recalculates", async () => {
    const { calls, service } = setup();
    await service.recalculate("12");
    expect(calls[0]).toMatchObject({ method: "PUT", url: "https://api.test/api/v1/business/car/12/maintenance/calculate" });
  });

  it("keeps hidden rows in this browser", async () => {
    const { service } = setup();
    await service.setHidden("12", "44", true);
    expect((await service.getSchedule("12")).items[0].hidden).toBe(true);
  });
});
