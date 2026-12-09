import { ApiError, NetworkError } from "../api/http";

/** The form field a message belongs to; "" for the whole form. */
export type ErrorField = "" | "phone" | "taxNumber" | "code" | "password";

/** What the sign-in / sign-up / reset screens do with a failed call. Messages are English source strings for t(). */
export type AuthProblem = {
  message: string;
  field: ErrorField;
  /** Code verification is locked for this many seconds: show the "restricted" countdown. */
  lockSeconds?: number;
  /** Log in is locked for this many seconds (correct password, locked account). */
  loginLockSeconds?: number;
  /** A new code can be requested after this many seconds. */
  cooldownSeconds?: number;
  /** The password-setup / reset token is gone: the person has to verify the number again. */
  reverify?: boolean;
};

type Known = Pick<AuthProblem, "message" | "field" | "reverify">;

const TOKEN_GONE: Known = { message: "Your verification has expired. Request a new code and verify your number again.", field: "", reverify: true };

/** The API's error codes (registration and login contracts). */
const MESSAGES: Record<string, Known> = {
  INVALID_PHONE: { message: "Enter an Azerbaijan mobile number.", field: "phone" },
  ACCOUNT_EXISTS: { message: "This number already has a business account. Log in instead.", field: "phone" },
  INVALID_CREDENTIALS: { message: "Incorrect phone number or password.", field: "" },
  ACCOUNT_NOT_FOUND: { message: "There is no business account for this number.", field: "phone" },
  ACCOUNT_NOT_ACTIVE: { message: "Finish registration before logging in.", field: "phone" },
  OTP_INCORRECT: { message: "That code is not right. Check the SMS and try again.", field: "code" },
  OTP_EXPIRED: { message: "This code has expired. Request a new one.", field: "code" },
  OTP_RESEND_COOLDOWN: { message: "Please wait before requesting a new code.", field: "" },
  INVALID_TOKEN: TOKEN_GONE,
  AUTH_TOKEN_EXPIRED: TOKEN_GONE,
  TAXPAYER_NOT_FOUND: { message: "No taxpayer was found for this TIN.", field: "taxNumber" },
  TAXPAYER_LOOKUP_FAILED: { message: "The tax service is not answering. Please try again later.", field: "taxNumber" },
  VALIDATION_ERROR: { message: "Some details are not valid. Check them and try again.", field: "" },
};

const GENERIC = "Something went wrong. Please try again.";
const OFFLINE = "Couldn't reach the server. Check your connection and try again.";
/** Fallbacks when a 429 comes without remainingSeconds: the contracts' lock and cooldown lengths. */
const OTP_LOCK_SECONDS = 600;
const LOGIN_LOCK_SECONDS = 300;
const RESEND_COOLDOWN_SECONDS = 30;

/** Turns any error from the auth APIs into what the screens should show. */
export function describeAuthError(error: unknown): AuthProblem {
  if (error instanceof NetworkError) return { message: OFFLINE, field: "" };
  if (!(error instanceof ApiError)) return { message: GENERIC, field: "" };
  const seconds = error.remainingSeconds;
  switch (error.code) {
    case "OTP_VERIFY_LOCKED":
      return { message: "", field: "", lockSeconds: seconds ?? OTP_LOCK_SECONDS };
    case "LOGIN_LOCKED":
      return { message: "Your account is temporarily locked.", field: "", loginLockSeconds: seconds ?? LOGIN_LOCK_SECONDS };
    case "OTP_RESEND_COOLDOWN":
      return { ...MESSAGES.OTP_RESEND_COOLDOWN, cooldownSeconds: seconds ?? RESEND_COOLDOWN_SECONDS };
    default:
      return { ...(MESSAGES[error.code] ?? { message: GENERIC, field: "" }) };
  }
}
