import { businessPath } from "../paths";
import { getAccessToken } from "../session/refresh";
import { clearSession, readSession } from "../session/session";
import { tokenBusinessUserId } from "../session/tokenExpiry";
import { ApiError, type ApiLang } from "./http";

/** Who is calling the business car API: the access token, the phone stored for the account, and the language. */
export type ApiAuth = { token: string; phone: string; userId?: number; lang: ApiLang };

/** The panel's language, as useLocale sets it on <html lang>. */
export const currentLang = (): ApiLang => (typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "az");

/** The session is gone or the API refused the token: log in again. */
function signedOut(): never {
  clearSession();
  location.replace(businessPath("login"));
  throw new Error("Signed out");
}

/** Token, phone and language for a call; refreshes the token first when it is about to run out. */
async function currentAuth(): Promise<ApiAuth> {
  const token = await getAccessToken();
  const session = readSession();
  const phone = session?.phone;
  if (!token || !phone) signedOut();
  return { token, phone, userId: session?.userId ?? tokenBusinessUserId(token), lang: currentLang() };
}

/** Runs a call with the caller's auth and sends them to log in when the token is refused. */
export async function authorized<T>(call: (auth: ApiAuth) => Promise<T>): Promise<T> {
  try {
    return await call(await currentAuth());
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) signedOut();
    throw error;
  }
}

export const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;

/** Lists answer 404 when they are empty; a missing photo is a 404 too. */
export const emptyOn404 = <T>(error: unknown, empty: T): T => {
  if (isNotFound(error)) return empty;
  throw error;
};
