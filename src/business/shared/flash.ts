import { readStored, writeStored } from "./sessionStore";

/** A message for the next page to show once, e.g. "Car deleted" after leaving a deleted car's page. */
const KEY = "ccb-flash";

export const setFlash = (message: string) => writeStored(KEY, message);

export function takeFlash(): string | null {
  const message = readStored<string>(KEY);
  if (message) {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* nothing to clean up */
    }
  }
  return message;
}
