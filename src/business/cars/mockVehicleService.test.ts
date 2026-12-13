import { describe, expect, it } from "vitest";
import { createMockVehicleService } from "./mockVehicleService";
import type { NewVehicle } from "./types";

const car: NewVehicle = {
  vin: "1HGCM82633A004352",
  vinType: "standard",
  make: "BMW",
  model: "M4",
  plate: "90-AB-123",
  engineTypeId: 1,
  mileageKm: 12_000,
  engineCc: 2998,
  year: 2024,
  colorId: 1,
  bodyType: "Coupe",
};

describe("mock VehicleService", () => {
  it("lists the 24 demo cars a page at a time and searches make, model and plate", async () => {
    const service = createMockVehicleService();
    const first = await service.listVehicles({ search: "", page: 1, pageSize: 7 });
    expect(first.total).toBe(24);
    expect(first.items).toHaveLength(7);
    const found = await service.listVehicles({ search: "10es001", page: 1, pageSize: 7 });
    expect(found.items.map((v) => v.id)).toEqual(["veh-1"]);
  });

  it("starts empty in the empty-garage demo", async () => {
    expect((await createMockVehicleService({ empty: true }).listVehicles({ search: "", page: 1, pageSize: 7 })).total).toBe(0);
  });

  it("adds a car and rejects a second one with the same VIN or plate", async () => {
    const service = createMockVehicleService();
    const added = await service.addVehicle(car);
    expect(added.ok).toBe(true);
    expect(await service.addVehicle(car)).toMatchObject({ ok: false, field: "vin" });
    expect(await service.addVehicle({ ...car, vin: "2HGCM82633A004352" })).toMatchObject({ ok: false, field: "plate" });
  });

  it("updates a car, allowing its own VIN and plate", async () => {
    const service = createMockVehicleService();
    const before = (await service.getVehicle("veh-1"))!;
    const changes = { ...car, vin: before.vin, plate: before.plate, colorId: 1 };
    const result = await service.updateVehicle("veh-1", changes);
    expect(result).toMatchObject({ ok: true, vehicle: { color: "Black", colorId: 1, engineType: "Petrol", vin: before.vin } });
    expect(await service.updateVehicle("veh-2", changes)).toMatchObject({ ok: false, field: "vin" });
  });

  it("keeps changes for the tab and deletes cars", async () => {
    const service = createMockVehicleService();
    await service.updateMileage("veh-1", 130_000);
    await service.deleteVehicle("veh-2");
    const reopened = createMockVehicleService();
    expect((await reopened.getVehicle("veh-1"))?.mileageKm).toBe(130_000);
    expect(await reopened.getVehicle("veh-2")).toBeNull();
    // pictures are attached again, not stored
    expect((await reopened.getVehicle("veh-1"))?.imageUrl).toBeTruthy();
  });
});
