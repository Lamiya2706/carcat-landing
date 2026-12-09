import { z } from "zod";

/** What login, password reset, refresh and registration's set-password answer with. */
export const authTokensSchema = z.object({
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

export type AuthTokens = z.infer<typeof authTokensSchema>;

/** "OTP sent" answer of register / forgot password / resend. */
export const otpSentSchema = z.object({ message: z.string().nullish(), next: z.string().nullish(), resendAfterSeconds: z.number().nullish() });
export type OtpSent = z.infer<typeof otpSentSchema>;
