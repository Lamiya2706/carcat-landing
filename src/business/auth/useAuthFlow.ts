import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useT } from "../i18n/LocaleContext";
import { businessPath } from "../paths";
import { saveSession } from "../session/session";
import { COUNTRY_CODE } from "../shared/phone";
import { useCountdown } from "../shared/useCountdown";
import { authService, type AuthPurpose } from "./authService";
import { CODE_LENGTH, codeSchema, loginPasswordSchema, newPasswordSchema, phoneSchema, problem, termsSchema } from "./schemas";

export type AuthTab = "login" | "signup";
export type AuthStep = AuthTab | "forgot" | "verify" | "restricted" | "newPassword" | "createPassword" | "done";
export type ErrorField = "" | "phone" | "password" | "code";

const RESEND_SECONDS = 30;

/**
 * State and actions of the sign-in / sign-up / reset flow. The step components only render what this returns.
 *
 * login ──forgot──> forgot ──> verify ──> newPassword ──> done
 * signup ─────────────────────> verify ──> createPassword ──> done
 *                               verify ──(too many codes)──> restricted ──(time up)──> verify
 */
export function useAuthFlow(initialTab: AuthTab) {
  const t = useT();
  const [step, setStep] = useState<AuthStep>(initialTab);
  const [purpose, setPurpose] = useState<AuthPurpose>("signup");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [code, setCode] = useState("");
  const [error, setErrorText] = useState("");
  const [errorField, setErrorField] = useState<ErrorField>("");
  const [busy, setBusy] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [restrictedUntil, setRestrictedUntil] = useState(0);
  const resendLeft = useCountdown(resendAt);
  const restrictLeft = useCountdown(restrictedUntil);

  const setError = useCallback((message: string, field: ErrorField = "") => {
    setErrorText(message);
    setErrorField(message ? field : "");
  }, []);

  // the tab title follows the flow the person is in
  const inSignup = step === "signup" || (purpose === "signup" && ["verify", "restricted", "createPassword", "done"].includes(step));
  useEffect(() => {
    document.title = `${inSignup ? t("Sign up") : t("Log in")} — CarCat Business`;
  }, [inSignup, t]);

  // browser back/forward between /business/login/ and /business/signup/
  useEffect(() => {
    const onPop = () => setStep(location.pathname.includes("/business/signup") ? "signup" : "login");
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => setError(""), [step, setError]);

  // when the restriction ends, go back to entering the code
  useEffect(() => {
    if (step === "restricted" && restrictedUntil && restrictLeft === 0) {
      setRestrictedUntil(0);
      setCode("");
      setStep("verify");
    }
  }, [step, restrictLeft, restrictedUntil]);

  const fullPhone = COUNTRY_CODE + phone;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch {
      setError(t("Something went wrong. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const restrict = (until: number) => {
    setRestrictedUntil(until);
    setStep("restricted");
  };

  const sendCode = (nextPurpose: AuthPurpose) =>
    run(async () => {
      const r = await authService.sendCode(fullPhone, nextPurpose);
      if (!r.ok) return r.restrictedUntil ? restrict(r.restrictedUntil) : setError(t(r.error));
      setPurpose(nextPurpose);
      setCode("");
      setResendAt(Date.now() + RESEND_SECONDS * 1000);
      setStep("verify");
    });

  const switchTab = (tab: AuthTab) => {
    if (step === tab) return;
    history.pushState(null, "", businessPath(tab));
    setPassword("");
    setStep(tab);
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
        if (!check(termsSchema, agreed)) return;
        return sendCode("signup");
      case "forgot":
        if (!requirePhone()) return;
        return sendCode("reset");
      case "verify":
        if (!check(codeSchema, code, "code")) return;
        return run(async () => {
          const r = await authService.verifyCode(fullPhone, code);
          if (!r.ok) return r.restrictedUntil ? restrict(r.restrictedUntil) : setError(t(r.error), "code");
          setPassword("");
          setStep(purpose === "signup" ? "createPassword" : "newPassword");
        });
      case "newPassword":
      case "createPassword":
        if (!check(newPasswordSchema, password, "password")) return;
        return run(async () => {
          const r = await authService.setPassword(fullPhone, password, purpose);
          if (!r.ok) return setError(t(r.error));
          setPassword("");
          setStep("done");
        });
    }
  };

  const back = () => {
    if (step === "forgot") setStep("login");
    else if (step === "verify" || step === "restricted") setStep(purpose === "signup" ? "signup" : "forgot");
    else if (step === "newPassword" || step === "createPassword") setStep("verify");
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
    goToForgot: () => setStep("forgot"),
    resendCode: () => sendCode(purpose),
    resendLeft,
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
