import type { NewVehicle, Vehicle } from "../types";

/**
 * When an edited car needs a new AI photo. The photo shows the car's make and model, year, colour and
 * plate, so only a change to one of those asks for a new one; mileage, engine, body type and the
 * schedule leave the photo as it is.
 */
type PhotoFields = Pick<Vehicle, "make" | "model" | "year" | "colorId" | "plate">;

const norm = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");
const plain = (plate: string) => plate.toUpperCase().replace(/[^0-9A-Z]/g, "");

export function photoFieldsChanged(before: PhotoFields, after: PhotoFields | NewVehicle): boolean {
  return (
    norm(before.make) !== norm(after.make) ||
    norm(before.model) !== norm(after.model) ||
    before.year !== after.year ||
    (before.colorId ?? null) !== (after.colorId ?? null) ||
    plain(before.plate) !== plain(after.plate)
  );
}

/**
 * While a new photo is being made the backend may still answer with the old one, so the old photo's
 * fingerprint is kept (car id → fingerprint) and a photo with that fingerprint doesn't count as the new one.
 */
const KEY = "ccb-photo-replacing";

function read(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

function write(map: Record<string, string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* storage unavailable: the old photo may show again until the new one arrives */
  }
}

export const replacedPhoto = (carId: string): string | undefined => read()[carId];

export function rememberReplacedPhoto(carId: string, fingerprint: string) {
  write({ ...read(), [carId]: fingerprint });
}

export function forgetReplacedPhoto(carId: string) {
  const { [carId]: _done, ...rest } = read();
  write(rest);
}

/** Size plus a SHA-256 of the bytes (size and type alone where hashing isn't available). */
export async function photoFingerprint(blob: Blob): Promise<string> {
  try {
    const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
    const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    return `${blob.size}:${hex}`;
  } catch {
    return `${blob.size}:${blob.type}`;
  }
}
