import { businessCarHttp } from "../../api/client";
import { ApiError, type ApiLang } from "../../api/http";
import { businessPath } from "../../paths";
import { getAccessToken } from "../../session/refresh";
import { clearSession, readSession } from "../../session/session";
import { tokenBusinessUserId } from "../../session/tokenExpiry";
import type { CatalogService, VehicleQuery, VehicleService } from "../types";
import { createCarApi, type CarApi, type CarApiAuth } from "./carApi";
import { carToVehicle, saveFailure, vehicleToApi, vinDetailsFromApi } from "./mapping";

/** The panel's language, as useLocale sets it on <html lang>. */
const currentLang = (): ApiLang => (typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "az");

/** The session is gone or the API refused the token: log in again. */
function signedOut(): never {
  clearSession();
  location.replace(businessPath("login"));
  throw new Error("Signed out");
}

/** Token, phone and language for a car API call; refreshes the token first when it is about to run out. */
async function currentAuth(): Promise<CarApiAuth> {
  const token = await getAccessToken();
  const session = readSession();
  const phone = session?.phone;
  if (!token || !phone) signedOut();
  return { token, phone, userId: session?.userId ?? tokenBusinessUserId(token), lang: currentLang() };
}

/** Runs a call with the caller's auth and sends them to log in when the token is refused. */
async function authorized<T>(call: (auth: CarApiAuth) => Promise<T>): Promise<T> {
  try {
    return await call(await currentAuth());
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) signedOut();
    throw error;
  }
}

const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;
/** Lists answer 404 when they are empty. */
const emptyOn404 = <T>(error: unknown, empty: T): T => {
  if (isNotFound(error)) return empty;
  throw error;
};

const compact = (s: string) => s.toLowerCase().replace(/[\s-]/g, "");

export function createApiVehicleService(api: CarApi = createCarApi(businessCarHttp)): VehicleService {
  const listAll = () =>
    authorized(async (auth) => (await api.list(auth).catch((e) => emptyOn404(e, []))).map(carToVehicle));
  const find = async (id: string) => (await listAll()).find((v) => v.id === id) ?? null;

  return {
    // the API returns the whole garage (newest first): search and paging happen here
    async listVehicles({ search, page, pageSize }: VehicleQuery) {
      const q = compact(search);
      const found = (await listAll()).filter((v) => !q || compact(`${v.make}${v.model}${v.plate}`).includes(q));
      const start = (page - 1) * pageSize;
      return { items: found.slice(start, start + pageSize), total: found.length };
    },

    getVehicle: find,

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
