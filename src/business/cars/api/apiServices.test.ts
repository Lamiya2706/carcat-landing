import { describe, expect, it, vi } from "vitest";
import { createHttpClient } from "../../api/http";
import { createCarApi } from "./carApi";
import { createApiVehicleService } from "./apiServices";

vi.mock("../../session/refresh", () => ({ getAccessToken: async () => "tok" }));
vi.mock("../../session/session", () => ({ readSession: () => ({ token: "tok", phone: "+994501112233", userId: 1 }), clearSession: () => {} }));

const answering = (status: number, body: string) =>
  createApiVehicleService(createCarApi(createHttpClient("https://api.test", (async () => new Response(body, { status })) as typeof fetch)));

describe("API vehicle service", () => {
  it("treats a 404 car list as an empty garage", async () => {
    const service = answering(404, JSON.stringify({ error: "Not Found", message: "Avtomobil tapılmadı", status: 404 }));
    await expect(service.listVehicles({ search: "", page: 1, pageSize: 10 })).resolves.toEqual({ items: [], total: 0 });
  });

  it("treats a 404 with a body that isn't JSON as empty too", async () => {
    const service = answering(404, "<html>Not Found</html>");
    await expect(service.listVehicles({ search: "", page: 1, pageSize: 10 })).resolves.toEqual({ items: [], total: 0 });
  });
});
