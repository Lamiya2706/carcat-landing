import { authorized, emptyOn404 } from "../../api/authorized";
import { businessCarFiles, businessCarHttp } from "../../api/client";
import { ApiError } from "../../api/http";
import { sortByMileage, type CatalogService, type VehicleQuery, type VehicleService } from "../types";
import { moveCar, sortBySavedOrder } from "../order/carOrder";
import { createCarApi, type CarApi } from "./carApi";
import { createMaintenanceApi, type MaintenanceApi } from "./maintenanceApi";
import { carToVehicle, saveFailure, vehicleToApi, vinDetailsFromApi } from "./mapping";

const compact = (s: string) => s.toLowerCase().replace(/[\s-]/g, "");

export function createApiVehicleService(
  api: CarApi = createCarApi(businessCarHttp),
  photos: MaintenanceApi = createMaintenanceApi(businessCarHttp, businessCarFiles),
): VehicleService {
  const listAll = () =>
    authorized(async (auth) => sortBySavedOrder((await api.list(auth).catch((e) => emptyOn404(e, []))).map(carToVehicle)));
  const find = async (id: string) => (await listAll()).find((v) => v.id === id) ?? null;

  return {
    // the API returns the whole garage (newest first): the saved order, search and paging happen here
    async listVehicles({ search, page, pageSize, sort }: VehicleQuery) {
      const q = compact(search);
      const found = sortByMileage(await listAll(), sort).filter((v) => !q || compact(`${v.make}${v.model}${v.plate}`).includes(q));
      const start = (page - 1) * pageSize;
      return { items: found.slice(start, start + pageSize), total: found.length };
    },

    getVehicle: find,

    async moveVehicle(id, toId) {
      moveCar(await listAll(), id, toId);
    },

    async checkVin(vin) {
      try {
        return { ok: true, details: vinDetailsFromApi(await authorized((auth) => api.checkVin(vin, auth))) };
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) return { ok: false, error: error.message };
        throw error;
      }
    },

    async addVehicle(input) {
      try {
        return { ok: true, vehicle: carToVehicle(await authorized((auth) => api.add(vehicleToApi(input), auth))) };
      } catch (error) {
        return saveFailure(error);
      }
    },

    async updateVehicle(id, changes) {
      const current = await find(id);
      if (!current) return { ok: false, error: "This car is no longer in your garage." };
      // VIN and the decoder fields are fixed once the car exists
      const { vin: _vin, vinProvidedFields: _fields, ...body } = vehicleToApi(changes, current);
      try {
        return { ok: true, vehicle: carToVehicle(await authorized((auth) => api.editDetails(Number(id), body, auth))) };
      } catch (error) {
        return saveFailure(error);
      }
    },

    async updateMileage(id, mileageKm) {
      const current = await find(id);
      if (!current) throw new Error("Vehicle not found");
      return carToVehicle(await authorized((auth) => api.updateMileage(current.vin, mileageKm, auth)));
    },

    async deleteVehicle(id) {
      await authorized((auth) => api.remove(Number(id), auth));
    },

    // a car without a photo answers 404
    getPhoto: (id) => authorized((auth) => photos.carPhoto(Number(id), auth).catch((e) => emptyOn404<Blob | null>(e, null))),

    async generatePhoto(id) {
      const queued = await authorized((auth) => photos.generateCarPhoto(Number(id), auth));
      return { message: queued.message ?? "Your photo is being prepared", remainingSeconds: queued.remainingSeconds ?? undefined };
    },
  };
}

export function createApiCatalogService(api: CarApi = createCarApi(businessCarHttp)): CatalogService {
  // models are listed by brand id; remember the ids from the last brand list
  let brandIds = new Map<string, number>();
  const brands = () =>
    authorized(async (auth) => {
      const list = await api.brands(auth).catch((e) => emptyOn404(e, []));
      brandIds = new Map(list.map((b) => [b.brandName, b.brandId]));
      return list;
    });

  return {
    listMakes: async () => (await brands()).map((b) => b.brandName),
    async listModels(make) {
      if (!brandIds.has(make)) await brands();
      const id = brandIds.get(make);
      if (id === undefined) return [];
      return authorized(async (auth) => (await api.models(id, auth).catch((e) => emptyOn404(e, []))).map((m) => m.modelName));
    },
    listEngineTypes: () => authorized(async (auth) => (await api.engineTypes(auth).catch((e) => emptyOn404(e, []))).map((e) => ({ id: e.engineTypeId, name: e.engineType }))),
    listColors: () =>
      authorized(async (auth) => (await api.colors(auth).catch((e) => emptyOn404(e, []))).map((c) => ({ id: c.colorId, name: c.color, hex: c.hex ?? undefined }))),
    listBodyTypes: () => authorized(async (auth) => (await api.bodyTypes(auth).catch((e) => emptyOn404(e, []))).map((b) => b.bodyType)),
    listYears: () => authorized(async (auth) => (await api.years(auth).catch((e) => emptyOn404(e, []))).map((y) => y.modelYear)),
  };
}
