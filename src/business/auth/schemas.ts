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
/** Tax number (VÖEN): optional; 10 digits ending in 1 (legal entity) or 2 (natural person). */
export const TAX_NUMBER_DIGITS = 10;
export const taxNumberSchema = z
  .string()
  .regex(new RegExp(`^(\\d{${TAX_NUMBER_DIGITS}})?$`), "The TIN has 10 digits.")
  .refine((v) => v === "" || /[12]$/.test(v), "The TIN must end with 1 or 2.");
export const companyNameSchema = z.string().max(200, "Use at most 200 characters.");
export const termsSchema = z.literal(true, { error: "Please agree to the Terms of Service and Privacy Policy." });

/** First problem with a value, or null when it is valid. */
export function problem(schema: z.ZodType, value: unknown): string | null {
  const result = schema.safeParse(value);
  return result.success ? null : (result.error.issues[0]?.message ?? null);
}
