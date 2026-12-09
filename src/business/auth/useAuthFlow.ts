import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useT } from "../i18n/LocaleContext";
import { businessPath } from "../paths";
import { sessionFromTokens } from "../session/fromTokens";
import { saveSession } from "../session/session";
import { COUNTRY_CODE } from "../shared/phone";
import { useCountdown } from "../shared/useCountdown";
import type { AuthTokens } from "./authResponse";
import { describeAuthError, type AuthProblem, type ErrorField } from "./authErrors";
import { useForgotPassword, useLogin, useResendResetOtp, useResetPassword, useVerifyResetOtp } from "./login/queries";
import { useRegister, useResendOtp, useSetPassword, useTaxpayer, useVerifyOtp } from "./registration/queries";
import {
  CODE_LENGTH,
  codeSchema,
  loginPasswordSchema,
  newPasswordSchema,
  phoneSchema,
  problem,
  TAX_NUMBER_DIGITS,
  taxNumberSchema,
  termsSchema,
} from "./schemas";

export type AuthTab = "login" | "signup";
export type AuthStep = AuthTab | "signupPhone" | "forgot" | "verify" | "restricted" | "newPassword" | "createPassword" | "done";
/** Which code flow the verify / password steps belong to. */
export type AuthPurpose = "signup" | "reset";
export type { ErrorField };

/** Timings of the registration API contract. */
export const RESEND_SECONDS = 30;
export const CODE_VALID_SECONDS = 3 * 60;

const secondsFromNow = (seconds: number) => Date.now() + seconds * 1000;

/**
 * State and actions of the sign-in / sign-up / reset flow. The step components only render what this returns.
 *
 * login ──forgot──> forgot ──> verify ──> newPassword ──> done          (login API)
 * signup (TIN → company name) ──> signupPhone ─register─> verify ──> createPassword ──> done   (registration API)
 * login (correct password, locked account) shows a countdown until it can be tried again
 *                            verify ──(3 wrong codes)──> restricted ──(time up)──> verify
 */
export function useAuthFlow(initialTab: AuthTab) {
  const t = useT();
  const [step, setStep] = useState<AuthStep>(initialTab);
  const [purpose, setPurpose] = useState<AuthPurpose>("signup");
  const [phone, setPhone] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [code, setCode] = useState("");
  /** passwordSetupToken (sign up) or resetToken (reset) from the code check. */
  const [passwordToken, setPasswordToken] = useState("");
  const [error, setErrorText] = useState("");
  const [errorField, setErrorField] = useState<ErrorField>("");
  const [busy, setBusy] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [codeExpiresAt, setCodeExpiresAt] = useState(0);
  const [restrictedUntil, setRestrictedUntil] = useState(0);
  const [loginLockedUntil, setLoginLockedUntil] = useState(0);
  const resendLeft = useCountdown(resendAt);
  const codeLeft = useCountdown(codeExpiresAt);
  const restrictLeft = useCountdown(restrictedUntil);
  const loginLockLeft = useCountdown(loginLockedUntil);

  const register = useRegister();
  const resendOtp = useResendOtp();
  const verifyOtp = useVerifyOtp();
  const createAccount = useSetPassword();
  // the TIN is looked up as soon as it is complete; the company name comes from it
  const taxpayer = useTaxpayer(taxNumber);
  const companyName = taxpayer.data?.taxNumber === taxNumber ? taxpayer.data.name : "";
  const login = useLogin();
  const forgotPassword = useForgotPassword();
  const resendResetOtp = useResendResetOtp();
  const verifyResetOtp = useVerifyResetOtp();
  const resetPassword = useResetPassword();

  const setError = useCallback((message: string, field: ErrorField = "") => {
    setErrorText(message);
    setErrorField(message ? field : "");
  }, []);

  /** Moves to another step with a clean slate of errors. */
  const go = useCallback(
    (next: AuthStep) => {
      setError("");
      setStep(next);
    },
    [setError],
  );

  // the tab title follows the flow the person is in
  const inSignup = step === "signup" || step === "signupPhone" || (purpose === "signup" && ["verify", "restricted", "createPassword", "done"].includes(step));
  useEffect(() => {
    document.title = `${inSignup ? t("Sign up") : t("Log in")} — CarCat Business`;
  }, [inSignup, t]);

  // browser back/forward between /business/login/ and /business/signup/
  useEffect(() => {
    const onPop = () => go(location.pathname.includes("/business/signup") ? "signup" : "login");
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, [go]);


  // when the restriction ends, go back to entering the code
  useEffect(() => {
    if (step === "restricted" && restrictedUntil && restrictLeft === 0) {
      setRestrictedUntil(0);
      setCode("");
      go("verify");
    }
  }, [step, restrictLeft, restrictedUntil, go]);

  // when the login lock ends, the form is usable again
  useEffect(() => {
    if (loginLockedUntil && loginLockLeft === 0) {
      setLoginLockedUntil(0);
      setError("");
    }
  }, [loginLockedUntil, loginLockLeft, setError]);

  const fullPhone = COUNTRY_CODE + phone;

  const restrict = (until: number) => {
    setRestrictedUntil(until);
    go("restricted");
  };

  /** Shows what a failed API call means on the current screen. */
  const showProblem = (p: AuthProblem) => {
    if (p.lockSeconds) return restrict(secondsFromNow(p.lockSeconds));
    if (p.loginLockSeconds) setLoginLockedUntil(secondsFromNow(p.loginLockSeconds));
    if (p.cooldownSeconds) setResendAt(secondsFromNow(p.cooldownSeconds));
    if (p.reverify) {
      setPasswordToken("");
      setCode("");
      setCodeExpiresAt(0);
      setResendAt(0);
      go("verify");
      return setError(t(p.message));
    }
    // the phone field is only on the first screen of each flow
    if (p.field === "phone" && !["login", "signupPhone", "forgot"].includes(step)) return setError(t(p.message));
    setError(t(p.message), p.field);
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      showProblem(describeAuthError(e));
    } finally {
      setBusy(false);
    }
  };

  /** A code was sent: start the resend cooldown and the code's own 3 minutes. */
  const codeSent = (forPurpose: AuthPurpose, resendAfterSeconds?: number | null) => {
    setPurpose(forPurpose);
    setCode("");
    setResendAt(secondsFromNow(resendAfterSeconds ?? RESEND_SECONDS));
    setCodeExpiresAt(secondsFromNow(CODE_VALID_SECONDS));
  };

  /** Login, reset and sign up end with tokens: keep them as the session. */
  const signIn = (tokens: AuthTokens) => saveSession(sessionFromTokens(tokens, fullPhone));

  const startSignup = () =>
    run(async () => {
      const r = await register.mutateAsync({ phoneNumber: fullPhone, taxNumber, name: companyName || undefined });
      codeSent("signup", r.resendAfterSeconds);
      go("verify");
    });

  const startReset = () =>
    run(async () => {
      const r = await forgotPassword.mutateAsync(fullPhone);
      codeSent("reset", r.resendAfterSeconds);
      go("verify");
    });

  const resendCode = () =>
    run(async () => {
      const r = await (purpose === "signup" ? resendOtp : resendResetOtp).mutateAsync(fullPhone);
      codeSent(purpose, r.resendAfterSeconds);
    });

  const switchTab = (tab: AuthTab) => {
    if (step === tab) return;
    history.pushState(null, "", businessPath(tab));
    setPassword("");
    go(tab);
  };

  /** Shows the first rule a value breaks (on its field, if it has one); true when it passes. */
  const check = (schema: Parameters<typeof problem>[0], value: unknown, field: ErrorField = "") => {
    const message = problem(schema, value);
    if (message) setError(t(message), field);
    return !message;
  };
  const requirePhone = () => check(phoneSchema, phone, "phone");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    switch (step) {
      case "login":
        if (!requirePhone()) return;
        if (!check(loginPasswordSchema, password, "password")) return;
        if (loginLockLeft > 0) return;
        return run(async () => {
          signIn(await login.mutateAsync({ phoneNumber: fullPhone, password }));
          location.assign(businessPath("cars"));
        });
      case "signup":
        if (!check(taxNumberSchema, taxNumber, "taxNumber")) return;
        if (taxpayer.isFetching) return;
        if (taxpayer.isError) return setError(t(describeAuthError(taxpayer.error).message), "taxNumber");
        if (!companyName) return;
        if (!check(termsSchema, agreed)) return;
        return go("signupPhone");
      case "signupPhone":
        if (!requirePhone()) return;
        return startSignup();
      case "forgot":
        if (!requirePhone()) return;
        return startReset();
      case "verify":
        if (codeExpiresAt && codeLeft === 0) return setError(t("This code has expired. Request a new one."), "code");
        if (!check(codeSchema, code, "code")) return;
        return run(async () => {
          if (purpose === "signup") {
            const r = await verifyOtp.mutateAsync({ phoneNumber: fullPhone, otp: code });
            setPasswordToken(r.passwordSetupToken);
          } else {
            const r = await verifyResetOtp.mutateAsync({ phoneNumber: fullPhone, otp: code });
            setPasswordToken(r.resetToken);
          }
          setPassword("");
          go(purpose === "signup" ? "createPassword" : "newPassword");
        });
      case "createPassword":
      case "newPassword":
        if (!check(newPasswordSchema, password, "password")) return;
        return run(async () => {
          const tokens =
            step === "createPassword"
              ? await createAccount.mutateAsync({ passwordSetupToken: passwordToken, password })
              : await resetPassword.mutateAsync({ resetToken: passwordToken, password });
          signIn(tokens);
          setPassword("");
          setPasswordToken("");
          go("done");
        });
    }
  };

  const back = () => {
    if (step === "forgot") go("login");
    else if (step === "signupPhone") go("signup");
    else if (step === "verify" || step === "restricted") go(purpose === "signup" ? "signupPhone" : "forgot");
    else if (step === "newPassword" || step === "createPassword") go("verify");
  };

  const clearErrorFor = (field: ErrorField) => {
    if (errorField === field) setError("");
  };

  return {
    step,
    purpose,
    busy,
    submit,
    back,
    switchTab,
    goToForgot: () => go("forgot"),
    resendCode,
    resendLeft,
    /** Seconds the SMS code stays valid; 0 once it has expired. */
    codeLeft,
    codeExpired: codeExpiresAt > 0 && codeLeft === 0,
    /** Seconds until a locked account can try to log in again. */
    loginLockLeft,
    restrictLeft,
    /** Message for one field, or undefined when the error belongs elsewhere. */
    fieldError: (field: Exclude<ErrorField, "">) => (errorField === field ? error : undefined),
    /** Message that belongs to no single field. */
    formError: error && !errorField ? error : "",
    phone,
    setPhone: (digits: string) => {
      setPhone(digits);
      clearErrorFor("phone");
    },
    taxNumber,
    setTaxNumber: (value: string) => {
      setTaxNumber(value.replace(/\D/g, "").slice(0, TAX_NUMBER_DIGITS));
      clearErrorFor("taxNumber");
    },
    companyName,
    /** Typed by the person: stops the tax lookup from overwriting it. */
    /** The TIN lookup is running. */
    lookingUpTaxpayer: taxpayer.isFetching,
    /** Why the TIN lookup failed, as a source string for t(); "" when it didn't. */
    taxpayerProblem: taxpayer.isError ? describeAuthError(taxpayer.error).message : "",
    password,
    setPassword: (value: string) => {
      setPassword(value);
      clearErrorFor("password");
    },
    code,
    setCode: (value: string) => {
      setCode(value.replace(/\D/g, "").slice(0, CODE_LENGTH));
      clearErrorFor("code");
    },
    agreed,
    setAgreed,
  };
}

export type AuthFlow = ReturnType<typeof useAuthFlow>;
