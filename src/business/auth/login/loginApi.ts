import { z } from "zod";
import { businessHttp } from "../../api/client";
import type { ApiLang, HttpClient } from "../../api/http";
import { authTokensSchema, otpSentSchema, type AuthTokens, type OtpSent } from "../authResponse";

/**
 * Business login endpoints: log in, forgot password (SMS code → reset token → new password) and refresh.
 * Phone numbers go out as +994 and 9 digits. Only refresh sends an Authorization header (the refresh token).
 */
const BASE = "/api/v1/business";

const resetTokenSchema = z.object({ resetToken: z.string().min(1), next: z.string().nullish(), message: z.string().nullish() });
export type ResetTokenIssued = z.infer<typeof resetTokenSchema>;

export interface LoginApi {
  login(phoneNumber: string, password: string, lang?: ApiLang): Promise<AuthTokens>;
  /** Sends a 6-digit code to an active account's phone. */
  forgotPassword(phoneNumber: string, lang?: ApiLang): Promise<OtpSent>;
  resendResetOtp(phoneNumber: string, lang?: ApiLang): Promise<OtpSent>;
  verifyResetOtp(phoneNumber: string, otp: string, lang?: ApiLang): Promise<ResetTokenIssued>;
  /** Sets the new password; answers with fresh tokens (older refresh tokens stop working). */
  resetPassword(resetToken: string, password: string): Promise<AuthTokens>;
  /** A new access token for a refresh token. */
  refresh(refreshToken: string, lang?: ApiLang): Promise<AuthTokens>;
}

export function createLoginApi(http: HttpClient): LoginApi {
  const post = <T>(path: string, body: unknown, schema: z.ZodType<T>, lang?: ApiLang) => http(`${BASE}${path}`, { method: "POST", body, lang, schema });
  return {
    login: (phoneNumber, password, lang) => post("/login", { phoneNumber, password }, authTokensSchema, lang),
    forgotPassword: (phoneNumber, lang) => post("/password/forgot", { phoneNumber }, otpSentSchema, lang),
    resendResetOtp: (phoneNumber, lang) => post("/password/otp/resend", { phoneNumber }, otpSentSchema, lang),
    verifyResetOtp: (phoneNumber, otp, lang) => post("/password/otp/verify", { phoneNumber, otp }, resetTokenSchema, lang),
    resetPassword: (resetToken, password) => post("/password/reset", { resetToken, password }, authTokensSchema),
    refresh: (refreshToken, lang) => http(`${BASE}/refresh`, { method: "POST", token: refreshToken, lang, schema: authTokensSchema }),
  };
}

export const loginApi: LoginApi = createLoginApi(businessHttp);
