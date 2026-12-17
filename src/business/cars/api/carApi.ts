import { z } from "zod";
import type { ApiAuth } from "../../api/authorized";
import type { HttpClient } from "../../api/http";

/**
 * Business car API endpoints (VIN only). Every call carries the business access token and the business user id
 * (X-Business-User-Id); car calls also carry the account's phone number. Answers are parsed with the schemas below; fields it leaves empty are null.
 */
const BASE = "/api/v1/business/car";

const optionalNumber = z.number().nullish();
const optionalText = z.string().nullish();

export const apiCarSchema = z.object({
  carId: z.number(),
  vin: z.string(),
  plateNumber: optionalText,
  brand: optionalText,
  model: optionalText,
  modelYear: optionalNumber,
  color: optionalText,
  colorId: optionalNumber,
  engineType: optionalText,
  engineTypeId: optionalNumber,
  engineVolume: optionalNumber,
  transmissionType: optionalText,
  mileage: optionalNumber,
  bodyType: optionalText,
  vinProvidedFields: z.array(z.string()).nullish(),
  resource: optionalText,
});
export type ApiCar = z.infer<typeof apiCarSchema>;

export const vinCheckSchema = z.object({
  vin: z.string(),
  brand: optionalText,
  model: optionalText,
  modelYear: optionalNumber,
  bodyType: optionalText,
  transmissionType: optionalText,
  engineVolume: optionalNumber,
  engineType: optionalText,
  vinProvidedFields: z.array(z.string()).nullish(),
  resource: optionalText,
  // filled when the car is already in CarCat's database (e.g. an app customer's car)
  plateNumber: optionalText,
  mileage: optionalNumber,
  colorId: optionalNumber,
});
export type ApiVinCheck = z.infer<typeof vinCheckSchema>;

const removedSchema = z.object({ carId: z.number().nullish(), message: optionalText });
const colorSchema = z.object({ colorId: z.number(), color: z.string(), hex: optionalText, sortOrder: optionalNumber });
const brandSchema = z.object({ brandId: z.number(), brandName: z.string(), status: optionalText });
const modelSchema = z.object({ modelId: z.number(), modelName: z.string(), brandId: z.number().nullish(), status: optionalText });
const bodyTypeSchema = z.object({ bodyTypeId: z.number(), bodyType: z.string(), status: optionalText });
const transmissionSchema = z.object({ transmissionTypeId: z.number(), transmissionType: z.string(), status: optionalText });
const engineTypeSchema = z.object({ engineTypeId: z.number(), engineType: z.string(), status: optionalText });
const yearSchema = z.object({ modelYearId: z.number(), modelYear: z.number(), status: optionalText });

/** Body of add (required: vin, plateNumber, engineTypeId, mileage) and of edit details (all optional). */
export type ApiCarInput = {
  vin?: string;
  plateNumber?: string;
  brand?: string;
  model?: string;
  modelYear?: number;
  colorId?: number;
  engineTypeId?: number;
  engineVolume?: number;
  transmissionType?: string;
  bodyType?: string;
  mileage?: number;
  vinProvidedFields?: string[];
};

/** Who is calling: the access token and the phone stored for the business account. */
export type CarApiAuth = ApiAuth;

export function createCarApi(http: HttpClient) {
  const userHeaders = ({ userId }: CarApiAuth): Record<string, string> =>
    userId === undefined ? {} : { "X-Business-User-Id": String(userId) };
  const carHeaders = (a: CarApiAuth) => ({ ...userHeaders(a), phoneNumber: a.phone });
  return {
    checkVin: (vin: string, a: CarApiAuth) =>
      http(`${BASE}/check/vin`, { query: { vin }, token: a.token, lang: a.lang, headers: carHeaders(a), schema: vinCheckSchema }),
    add: (car: ApiCarInput, a: CarApiAuth) =>
      http(`${BASE}/add`, { method: "POST", body: car, token: a.token, lang: a.lang, headers: carHeaders(a), schema: apiCarSchema }),
    list: (a: CarApiAuth) => http(`${BASE}/list`, { token: a.token, lang: a.lang, headers: carHeaders(a), schema: z.array(apiCarSchema) }),
    editDetails: (carId: number, changes: ApiCarInput, a: CarApiAuth) =>
      http(`${BASE}/${carId}/details`, { method: "PUT", body: changes, token: a.token, lang: a.lang, headers: carHeaders(a), schema: apiCarSchema }),
    updateMileage: (vin: string, mileage: number, a: CarApiAuth) =>
      http(`${BASE}/mileage`, { method: "PUT", body: { vin, mileage }, token: a.token, lang: a.lang, headers: carHeaders(a), schema: apiCarSchema }),
    remove: (carId: number, a: CarApiAuth) =>
      http(`${BASE}/${carId}`, { method: "DELETE", token: a.token, lang: a.lang, headers: carHeaders(a), schema: removedSchema }),

    // catalogues: business user id, no phoneNumber
    colors: (a: CarApiAuth) => http(`${BASE}/colors`, { token: a.token, lang: a.lang, headers: userHeaders(a), schema: z.array(colorSchema) }),
    brands: (a: CarApiAuth) => http(`${BASE}/brands`, { token: a.token, lang: a.lang, headers: userHeaders(a), schema: z.array(brandSchema) }),
    models: (brandId: number, a: CarApiAuth) => http(`${BASE}/brands/${brandId}/models`, { token: a.token, lang: a.lang, headers: userHeaders(a), schema: z.array(modelSchema) }),
    bodyTypes: (a: CarApiAuth) => http(`${BASE}/body-types`, { token: a.token, lang: a.lang, headers: userHeaders(a), schema: z.array(bodyTypeSchema) }),
    transmissions: (a: CarApiAuth) => http(`${BASE}/transmissions`, { token: a.token, lang: a.lang, headers: userHeaders(a), schema: z.array(transmissionSchema) }),
    engineTypes: (a: CarApiAuth) => http(`${BASE}/engine-types`, { token: a.token, lang: a.lang, headers: userHeaders(a), schema: z.array(engineTypeSchema) }),
    years: (a: CarApiAuth) => http(`${BASE}/years`, { token: a.token, lang: a.lang, headers: userHeaders(a), schema: z.array(yearSchema) }),
  };
}

export type CarApi = ReturnType<typeof createCarApi>;
