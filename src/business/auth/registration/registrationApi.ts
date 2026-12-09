import { z } from "zod";
import { BUSINESS_API_URL } from "../../api/config";
import { createHttpClient, type ApiLang, type HttpClient } from "../../api/http";

/**
 * Business registration endpoints (public, no Authorization header):
 * taxpayer lookup → register (sends the SMS code) → resend → verify → set password.
 * Phone numbers go out as +994 and 9 digits.
 */
const BASE = "/api/v1/business";

const taxpayerSchema = z.object({ taxNumber: z.string(), name: z.string() });
const otpSentSchema = z.object({ message: z.string().nullish(), next: z.string().nullish(), resendAfterSeconds: z.number().nullish() });
const otpVerifiedSchema = z.object({ passwordSetupToken: z.string().min(1), next: z.string().nullish(), message: z.string().nullish() });
const accountCreatedSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().nullish(),
  role: z.string().nullish(),
  message: z.string().nullish(),
  name: z.string().nullish(),
  surname: z.string().nullish(),
  userId: z.number().nullish(),
  phoneNumber: z.string().nullish(),
  mustChangePassword: z.boolean().nullish(),
});

export type Taxpayer = z.infer<typeof taxpayerSchema>;
export type OtpSent = z.infer<typeof otpSentSchema>;
export type OtpVerified = z.infer<typeof otpVerifiedSchema>;
export type AccountCreated = z.infer<typeof accountCreatedSchema>;

export type RegisterInput = { phoneNumber: string; name?: string; taxNumber?: string };

export interface RegistrationApi {
  /** Company or person name for a tax number (VÖEN). */
  taxpayer(taxNumber: string, lang?: ApiLang): Promise<Taxpayer>;
  /** Starts sign-up and sends a 6-digit code by SMS. Terms are accepted by calling it. */
  register(input: RegisterInput, lang?: ApiLang): Promise<OtpSent>;
  resendOtp(phoneNumber: string, lang?: ApiLang): Promise<OtpSent>;
  verifyOtp(phoneNumber: string, otp: string, lang?: ApiLang): Promise<OtpVerified>;
  /** Creates the account and returns its access token. */
  setPassword(passwordSetupToken: string, password: string): Promise<AccountCreated>;
}

export function createRegistrationApi(http: HttpClient): RegistrationApi {
  return {
    taxpayer: (taxNumber, lang) => http(`${BASE}/taxpayer`, { query: { taxNumber }, lang, schema: taxpayerSchema }),
    register: ({ phoneNumber, name, taxNumber }, lang) =>
      http(`${BASE}/register`, {
        method: "POST",
        body: { phoneNumber, termsAccepted: true, ...(name ? { name } : {}), ...(taxNumber ? { taxNumber } : {}) },
        lang,
        schema: otpSentSchema,
      }),
    resendOtp: (phoneNumber, lang) => http(`${BASE}/otp/resend`, { method: "POST", body: { phoneNumber }, lang, schema: otpSentSchema }),
    verifyOtp: (phoneNumber, otp, lang) => http(`${BASE}/otp/verify`, { method: "POST", body: { phoneNumber, otp }, lang, schema: otpVerifiedSchema }),
    setPassword: (passwordSetupToken, password) =>
      http(`${BASE}/password`, { method: "POST", body: { passwordSetupToken, password }, schema: accountCreatedSchema }),
  };
}

export const registrationApi: RegistrationApi = createRegistrationApi(createHttpClient(BUSINESS_API_URL));
