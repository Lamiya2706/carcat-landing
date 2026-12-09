import { useMutation, useQuery } from "@tanstack/react-query";
import type { ApiLang } from "../../api/http";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { TAX_NUMBER_DIGITS, taxNumberSchema } from "../schemas";
import { registrationApi, type RegisterInput } from "./registrationApi";

/** Accept-Language for the panel's current language. */
const useApiLang = (): ApiLang => useLocaleContext().lang;

/** Name for a tax number, once it looks valid (10 digits ending in 1 or 2). */
export function useTaxpayer(taxNumber: string) {
  const lang = useApiLang();
  return useQuery({
    queryKey: ["business", "taxpayer", taxNumber],
    queryFn: () => registrationApi.taxpayer(taxNumber, lang),
    enabled: taxNumber.length === TAX_NUMBER_DIGITS && taxNumberSchema.safeParse(taxNumber).success,
    retry: false,
    staleTime: Infinity,
  });
}

export function useRegister() {
  const lang = useApiLang();
  return useMutation({ mutationFn: (input: RegisterInput) => registrationApi.register(input, lang) });
}

export function useResendOtp() {
  const lang = useApiLang();
  return useMutation({ mutationFn: (phoneNumber: string) => registrationApi.resendOtp(phoneNumber, lang) });
}

export function useVerifyOtp() {
  const lang = useApiLang();
  return useMutation({ mutationFn: ({ phoneNumber, otp }: { phoneNumber: string; otp: string }) => registrationApi.verifyOtp(phoneNumber, otp, lang) });
}

export function useSetPassword() {
  return useMutation({
    mutationFn: ({ passwordSetupToken, password }: { passwordSetupToken: string; password: string }) => registrationApi.setPassword(passwordSetupToken, password),
  });
}
