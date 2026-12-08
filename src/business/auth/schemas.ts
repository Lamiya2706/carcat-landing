import { z } from "zod";
import { PHONE_DIGITS } from "../shared/phone";

/** Rules of the log in / sign up / reset steps. Messages are English source strings for t(). */
export const CODE_LENGTH = 6;
export const MIN_PASSWORD = 8;

/** The 9 digits after +994. */
export const phoneSchema = z.string().regex(new RegExp(`^\\d{${PHONE_DIGITS}}$`), "Enter your 9-digit mobile number.");
export const loginPasswordSchema = z.string().min(1, "Enter your password.");
export const newPasswordSchema = z.string().min(MIN_PASSWORD, "Use at least 8 characters.");
export const codeSchema = z.string().regex(new RegExp(`^\\d{${CODE_LENGTH}}$`), "Enter the 6-digit code.");
export const termsSchema = z.literal(true, { error: "Please agree to the Terms of Service and Privacy Policy." });

/** First problem with a value, or null when it is valid. */
export function problem(schema: z.ZodType, value: unknown): string | null {
  const result = schema.safeParse(value);
  return result.success ? null : (result.error.issues[0]?.message ?? null);
}
