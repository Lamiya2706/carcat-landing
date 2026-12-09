import { ApiError, NetworkError } from "../../api/http";

/** The form field a message belongs to; "" for the whole form. */
export type ErrorField = "" | "phone" | "taxNumber" | "companyName" | "code" | "password";

/** What the sign-up screens do with a failed call. Messages are English source strings for t(). */
export type RegistrationProblem = {
  message: string;
  field: ErrorField;
  /** Verification is locked for this many seconds: show the "restricted" countdown. */
  lockSeconds?: number;
  /** A new code can be requested after this many seconds. */
  cooldownSeconds?: number;
  /** The password token is gone: the person has to verify the number again. */
  reverify?: boolean;
};

const MESSAGES: Record<string, Omit<RegistrationProblem, "lockSeconds" | "cooldownSeconds">> = {
  INVALID_PHONE: { message: "Enter an Azerbaijan mobile number.", field: "phone" },
  ACCOUNT_EXISTS: { message: "This number already has a business account. Log in instead.", field: "phone" },
  OTP_INCORRECT: { message: "That code is not right. Check the SMS and try again.", field: "code" },
  OTP_EXPIRED: { message: "This code has expired. Request a new one.", field: "code" },
  OTP_RESEND_COOLDOWN: { message: "Please wait before requesting a new code.", field: "" },
  INVALID_TOKEN: { message: "Your verification has expired. Request a new code and verify your number again.", field: "", reverify: true },
  AUTH_TOKEN_EXPIRED: { message: "Your verification has expired. Request a new code and verify your number again.", field: "", reverify: true },
  TAXPAYER_NOT_FOUND: { message: "No taxpayer was found for this TIN.", field: "" },
  TAXPAYER_LOOKUP_FAILED: { message: "The tax service is not answering. Please try again later.", field: "" },
  VALIDATION_ERROR: { message: "Some details are not valid. Check them and try again.", field: "" },
};

const GENERIC = "Something went wrong. Please try again.";
const OFFLINE = "Couldn't reach the server. Check your connection and try again.";
/** The API says "about 10 minutes" when it omits the exact time. */
const DEFAULT_LOCK_SECONDS = 600;

/** Turns any error from the registration API into what the screens should show. */
export function describeRegistrationError(error: unknown): RegistrationProblem {
  if (error instanceof NetworkError) return { message: OFFLINE, field: "" };
  if (!(error instanceof ApiError)) return { message: GENERIC, field: "" };
  if (error.code === "OTP_VERIFY_LOCKED") return { message: "", field: "", lockSeconds: error.remainingSeconds ?? DEFAULT_LOCK_SECONDS };
  const known = MESSAGES[error.code] ?? { message: GENERIC, field: "" as const };
  return error.code === "OTP_RESEND_COOLDOWN" ? { ...known, cooldownSeconds: error.remainingSeconds ?? 30 } : { ...known };
}
