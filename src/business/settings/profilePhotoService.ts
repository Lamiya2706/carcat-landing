import { authorized, currentLang, emptyOn404 } from "../api/authorized";
import { businessCarFiles, businessCarHttp } from "../api/client";
import { createMaintenanceApi, type MaintenanceApi } from "../cars/api/maintenanceApi";

/** The company's profile photo (Settings › Profile and the header). */
export interface ProfilePhotoService {
  /** null when there is no photo. */
  get(): Promise<Blob | null>;
  /** Uploads a photo, replacing the current one. */
  upload(file: File): Promise<void>;
  remove(): Promise<void>;
}

/** The profile photo on the business API (business-maintenance-photo-api.md, calls 7–9). */
export function createApiProfilePhotoService(api: MaintenanceApi = createMaintenanceApi(businessCarHttp, businessCarFiles)): ProfilePhotoService {
  return {
    get: () => authorized((auth) => api.profilePhoto(auth).catch((e) => emptyOn404<Blob | null>(e, null))),
    async upload(file) {
      await authorized((auth) => api.uploadProfilePhoto(file, { ...auth, lang: currentLang() }));
    },
    async remove() {
      // already gone is fine
      await authorized((auth) => api.deleteProfilePhoto(auth).catch((e) => emptyOn404(e, null)));
    },
  };
}

/** TEST stand-in: keeps the photo in memory. */
export function createMockProfilePhotoService(): ProfilePhotoService {
  let photo: Blob | null = null;
  return {
    get: async () => photo,
    async upload(file) {
      photo = file;
    },
    async remove() {
      photo = null;
    },
  };
}

export const profilePhotoService: ProfilePhotoService = createApiProfilePhotoService();
