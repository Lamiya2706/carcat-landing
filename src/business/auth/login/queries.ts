import { useMutation } from "@tanstack/react-query";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { loginApi } from "./loginApi";

type PhoneAndPassword = { phoneNumber: string; password: string };

export function useLogin() {
  const { lang } = useLocaleContext();
  return useMutation({ mutationFn: ({ phoneNumber, password }: PhoneAndPassword) => loginApi.login(phoneNumber, password, lang) });
}

export function useForgotPassword() {
  const { lang } = useLocaleContext();
  return useMutation({ mutationFn: (phoneNumber: string) => loginApi.forgotPassword(phoneNumber, lang) });
}

export function useResendResetOtp() {
  const { lang } = useLocaleContext();
  return useMutation({ mutationFn: (phoneNumber: string) => loginApi.resendResetOtp(phoneNumber, lang) });
}

export function useVerifyResetOtp() {
  const { lang } = useLocaleContext();
  return useMutation({ mutationFn: ({ phoneNumber, otp }: { phoneNumber: string; otp: string }) => loginApi.verifyResetOtp(phoneNumber, otp, lang) });
}

export function useResetPassword() {
  return useMutation({ mutationFn: ({ resetToken, password }: { resetToken: string; password: string }) => loginApi.resetPassword(resetToken, password) });
}
