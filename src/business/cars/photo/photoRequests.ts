import { useSyncExternalStore } from "react";

/**
 * Cars whose AI photo was asked for and is being made: car id → time (ms) until which to keep looking for it.
 * Kept in localStorage so the waiting animation carries on across pages (Add vehicle → My Cars → details).
 */
const KEY = "ccb-photo-requests";
/** How long a new photo may take before we stop waiting for it. */
export const PHOTO_WAIT_MS = 3 * 60_000;

type Requests = Record<string, number>;
const listeners = new Set<() => void>();

function read(): Requests {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Requests;
  } catch {
    return {};
  }
}

function write(requests: Requests) {
  try {
    localStorage.setItem(KEY, JSON.stringify(requests));
  } catch {
    /* storage unavailable: the animation lasts for this page only */
  }
  listeners.forEach((l) => l());
}

const ASKED_KEY = "ccb-photo-asked";
/** A car without a photo is asked for one again at most this often. */
const ASK_AGAIN_MS = 30 * 60_000;

function readAsked(): Requests {
  try {
    return JSON.parse(localStorage.getItem(ASKED_KEY) ?? "{}") as Requests;
  } catch {
    return {};
  }
}

/** A photo was asked for: wait for it until PHOTO_WAIT_MS from now. */
export function markPhotoRequested(carId: string, now = Date.now()) {
  try {
    localStorage.setItem(ASKED_KEY, JSON.stringify({ ...readAsked(), [carId]: now }));
  } catch {
    /* storage unavailable */
  }
  write({ ...read(), [carId]: now + PHOTO_WAIT_MS });
}

/** No photo was asked for this car lately, so one may be asked for now. */
export const mayAskForPhoto = (carId: string, now = Date.now()) => now - (readAsked()[carId] ?? 0) > ASK_AGAIN_MS;

/** The photo arrived (or the wait is over). */
export function clearPhotoRequest(carId: string) {
  const { [carId]: _done, ...rest } = read();
  write(rest);
}

/** Asked for less than PHOTO_WAIT_MS ago. */
export const isPhotoPending = (carId: string, now = Date.now()) => (read()[carId] ?? 0) > now;

/** Whether this car's photo is being made; re-renders when that changes, and when the wait runs out. */
export function usePhotoPending(carId: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      const until = read()[carId] ?? 0;
      const timer = until > Date.now() ? setTimeout(onChange, until - Date.now() + 50) : undefined;
      const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(onChange);
        clearTimeout(timer);
        window.removeEventListener("storage", onStorage);
      };
    },
    () => isPhotoPending(carId),
    () => false,
  );
}
