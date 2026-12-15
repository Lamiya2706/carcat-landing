import { z } from "zod";
import type { ApiAuth } from "../../api/authorized";
import type { BlobClient, HttpClient } from "../../api/http";

/**
 * Business maintenance and photo endpoints (business-maintenance-photo-api.md), on the same base as the car API.
 * Every call carries the access token, the account's phone number and the language. Unlike the car calls they
 * do not send X-Business-User-Id: the backend reads it from the token.
 */
const CAR = "/api/v1/business/car";
const PROFILE_PHOTO = "/api/v1/business/profile/photo";

const optionalNumber = z.number().nullish();
const optionalText = z.string().nullish();

/** One line of a car's maintenance schedule. Dates are display strings ("01 Jun, 2026") in the requested language. */
export const maintenanceLineSchema = z.object({
  percentageId: z.number(),
  serviceId: optionalNumber,
  serviceName: optionalText,
  serviceNameAz: optionalText,
  serviceNameEn: optionalText,
  serviceNameRu: optionalText,
  actionType: optionalText,
  intervalKm: optionalNumber,
  intervalMonth: optionalNumber,
  kmPercentage: optionalNumber,
  monthPercentage: optionalNumber,
  remainingKm: optionalNumber,
  lastServiceKm: optionalNumber,
  lastServiceDate: optionalText,
  nextServiceKm: optionalNumber,
  nextServiceDate: optionalText,
  status: optionalText,
  editable: z.boolean().nullish(),
  important: z.boolean().nullish(),
});
export type ApiMaintenanceLine = z.infer<typeof maintenanceLineSchema>;

export const carMaintenanceSchema = z.object({
  carId: z.number(),
  vin: optionalText,
  responseList: z.array(maintenanceLineSchema).nullish(),
});
export type ApiCarMaintenance = z.infer<typeof carMaintenanceSchema>;

const photoQueuedSchema = z.object({
  carId: optionalNumber,
  photoStatus: optionalText,
  message: optionalText,
  lockedUntil: optionalText,
  remainingSeconds: optionalNumber,
});
export type ApiPhotoQueued = z.infer<typeof photoQueuedSchema>;

const messageSchema = z.object({ message: optionalText }).passthrough();

/** Body of "edit one line": every field optional; dates as yyyy-MM-dd, kilometres 0 or more. */
export type ApiMaintenanceEdit = {
  lastServiceDate?: string;
  lastServiceKm?: number;
  nextServiceDate?: string;
  nextServiceKm?: number;
};

export function createMaintenanceApi(http: HttpClient, files: BlobClient) {
  const opts = (a: ApiAuth) => ({ token: a.token, lang: a.lang, headers: { phoneNumber: a.phone } });
  return {
    carMaintenance: (carId: number, a: ApiAuth) => http(`${CAR}/${carId}/maintenance`, { ...opts(a), schema: carMaintenanceSchema }),
    calculate: (carId: number, a: ApiAuth) => http(`${CAR}/${carId}/maintenance/calculate`, { ...opts(a), method: "PUT", schema: carMaintenanceSchema }),
    editLine: (carId: number, percentageId: number, body: ApiMaintenanceEdit, a: ApiAuth) =>
      http(`${CAR}/${carId}/maintenance/${percentageId}`, { ...opts(a), method: "PUT", body, schema: maintenanceLineSchema }),

    generateCarPhoto: (carId: number, a: ApiAuth) => http(`${CAR}/${carId}/photo/generate`, { ...opts(a), method: "POST", schema: photoQueuedSchema }),
    carPhoto: (carId: number, a: ApiAuth) => files(`${CAR}/${carId}/photo`, opts(a)),

    profilePhoto: (a: ApiAuth) => files(PROFILE_PHOTO, opts(a)),
    uploadProfilePhoto: (file: Blob, a: ApiAuth) => {
      const body = new FormData();
      body.append("file", file);
      return http(PROFILE_PHOTO, { ...opts(a), method: "POST", body, schema: messageSchema });
    },
    deleteProfilePhoto: (a: ApiAuth) => http(PROFILE_PHOTO, { ...opts(a), method: "DELETE", schema: messageSchema }),
  };
}

export type MaintenanceApi = ReturnType<typeof createMaintenanceApi>;
