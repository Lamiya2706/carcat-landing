import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useT } from "../i18n/LocaleContext";
import { businessPath } from "../paths";
import { saveSession } from "../session/session";
import { tokenExpiry } from "../session/tokenExpiry";
import { COUNTRY_CODE } from "../shared/phone";
import { useCountdown } from "../shared/useCountdown";
import { authService, type AuthPurpose } from "./authService";
import { useRegister, useResendOtp, useSetPassword, useVerifyOtp } from "./registration/queries";
import { describeRegistrationError, type ErrorField, type RegistrationProblem } from "./registration/registrationErrors";
import {
  CODE_LENGTH,
  codeSchema,
  companyNameSchema,
  loginPasswordSchema,
  newPasswordSchema,
  phoneSchema,
  problem,
  TAX_NUMBER_DIGITS,
  taxNumberSchema,
  termsSchema,
} from "./schemas";

export type AuthTab = "login" | "signup";
export type AuthStep = AuthTab | "forgot" | "verify" | "restricted" | "newPassword" | "createPassword" | "done";
export type { ErrorField };

/** Timings of the registration API contract. */
export const RESEND_SECONDS = 30;
export const CODE_VALID_SECONDS = 3 * 60;
/** The access token lasts 15 minutes and there is no refresh token. */
export const ACCESS_TOKEN_MINUTES = 15;

const secondsFromNow = (seconds: number) => Date.now() + seconds * 1000;

/**
 * State and actions of the sign-in / sign-up / reset flow. The step components only render what this returns.
 *
 * login ──forgot──> forgot ──> verify ──> newPassword ──> done          (test stand-in: authService)
 * signup ─register─────────> verify ──> createPassword ──> done         (registration API)
 *                            verify ──(3 wrong codes)──> restricted ──(time up)──> verify
 */
export function useAuthFlow(initialTab: AuthTab) {
  const t = useT();
  const [step, setStep] = useState<AuthStep>(initialTab);
  const [purpose, setPurpose] = useState<AuthPurpose>("signup");
  const [phone, setPhone] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyNameEdited, setCompanyNameEdited] = useState(false);
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [code, setCode] = useState("");
  const [passwordSetupToken, setPasswordSetupToken] = useState("");
  const [error, setErrorText] = useState("");
  const [errorField, setErrorField] = useState<ErrorField>("");
  const [busy, setBusy] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [codeExpiresAt, setCodeExpiresAt] = useState(0);
  const [restrictedUntil, setRestrictedUntil] = useState(0);
  const resendLeft = useCountdown(resendAt);
  const codeLeft = useCountdown(codeExpiresAt);
  const restrictLeft = useCountdown(restrictedUntil);

  const register = useRegister();
  const resendOtp = useResendOtp();
  const verifyOtp = useVerifyOtp();
  const createAccount = useSetPassword();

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
  const inSignup = step === "signup" || (purpose === "signup" && ["verify", "restricted", "createPassword", "done"].includes(step));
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

  const fullPhone = COUNTRY_CODE + phone;

  const restrict = (until: number) => {
    setRestrictedUntil(until);
    go("restricted");
  };

  /** Shows what a failed registration call means on the current screen. */
  const showProblem = (p: RegistrationProblem) => {
    if (p.lockSeconds) return restrict(secondsFromNow(p.lockSeconds));
    if (p.cooldownSeconds) setResendAt(secondsFromNow(p.cooldownSeconds));
    if (p.reverify) {
      setPasswordSetupToken("");
      setCode("");
      setCodeExpiresAt(0);
      setResendAt(0);
      go("verify");
      return setError(t(p.message));
    }
    if (p.field === "phone" && step !== "signup") return setError(t(p.message));
    setError(t(p.message), p.field);
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      showProblem(describeRegistrationError(e));
    } finally {
      setBusy(false);
    }
  };

  /** A code was sent: start the resend cooldown and the code's own 3 minutes. */
  const codeSent = (forPurpose: AuthPurpose, resendAfterSeconds?: number | null) => {
    setPurpose(forPurpose);
    setCode("");
    setResendAt(secondsFromNow(resendAfterSeconds ?? RESEND_SECONDS));
    // only the registration API tells us the code's lifetime
    setCodeExpiresAt(forPurpose === "signup" ? secondsFromNow(CODE_VALID_SECONDS) : 0);
  };

  const startSignup = () =>
    run(async () => {
      const r = await register.mutateAsync({ phoneNumber: fullPhone, taxNumber: taxNumber || undefined, name: companyName.trim() || undefined });
      codeSent("signup", r.resendAfterSeconds);
      go("verify");
    });

  /** Password reset is not in the API yet: it still runs on the test stand-in. */
  const startReset = () =>
    run(async () => {
      const r = await authService.sendCode(fullPhone, "reset");
      if (!r.ok) return r.restrictedUntil ? restrict(r.restrictedUntil) : setError(t(r.error));
      codeSent("reset");
      go("verify");
    });

  const resendCode = () =>
    purpose === "signup"
      ? run(async () => {
          const r = await resendOtp.mutateAsync(fullPhone);
          codeSent("signup", r.resendAfterSeconds);
        })
      : startReset();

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
        return run(async () => {
          const r = await authService.login(fullPhone, password);
          if (!r.ok) return setError(t(r.error));
          saveSession(r.session);
          location.assign(businessPath("cars"));
        });
      case "signup":
        if (!requirePhone()) return;
        if (!check(taxNumberSchema, taxNumber, "taxNumber")) return;
        if (!check(companyNameSchema, companyName, "companyName")) return;
        if (!check(termsSchema, agreed)) return;
        return startSignup();
      case "forgot":
        if (!requirePhone()) return;
        return startReset();
      case "verify":
        if (purpose === "signup" && codeExpiresAt && codeLeft === 0) return setError(t("This code has expired. Request a new one."), "code");
        if (!check(codeSchema, code, "code")) return;
        return run(async () => {
          if (purpose === "signup") {
            const r = await verifyOtp.mutateAsync({ phoneNumber: fullPhone, otp: code });
            setPasswordSetupToken(r.passwordSetupToken);
          } else {
            const r = await authService.verifyCode(fullPhone, code);
            if (!r.ok) return r.restrictedUntil ? restrict(r.restrictedUntil) : setError(t(r.error), "code");
          }
          setPassword("");
          go(purpose === "signup" ? "createPassword" : "newPassword");
        });
      case "createPassword":
        if (!check(newPasswordSchema, password, "password")) return;
        return run(async () => {
          const r = await createAccount.mutateAsync({ passwordSetupToken, password });
          saveSession({
            token: r.accessToken,
            phone: r.phoneNumber ?? fullPhone,
            expiresAt: tokenExpiry(r.accessToken) ?? Date.now() + ACCESS_TOKEN_MINUTES * 60_000,
          });
          setPassword("");
          setPasswordSetupToken("");
          go("done");
        });
      case "newPassword":
        if (!check(newPasswordSchema, password, "password")) return;
        return run(async () => {
          const r = await authService.setPassword(fullPhone, password, purpose);
          if (!r.ok) return setError(t(r.error));
          setPassword("");
          go("done");
        });
    }
  };

  const back = () => {
    if (step === "forgot") go("login");
    else if (step === "verify" || step === "restricted") go(purpose === "signup" ? "signup" : "forgot");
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
    /** Seconds the signup code stays valid; 0 once it has expired (or on reset, where it is not tracked). */
    codeLeft,
    codeExpired: purpose === "signup" && codeExpiresAt > 0 && codeLeft === 0,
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
    setCompanyName: (value: string) => {
      setCompanyName(value);
      setCompanyNameEdited(value !== "");
      clearErrorFor("companyName");
    },
    /** Filled from the taxpayer lookup, unless the person typed their own name. */
    suggestCompanyName: (name: string) => {
      if (!companyNameEdited) setCompanyName(name);
    },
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
