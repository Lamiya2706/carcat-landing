import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLanding } from "../useLanding";
import logo from "../assets/carcat-business-logo.svg";
import photo from "../assets/business-auth.webp";
import "@fontsource-variable/dm-sans";
import Input from "./Input";
import { businessAuth, TEST_CODE, TEST_MODE } from "./auth";

type Tab = "login" | "signup";
type Step = Tab | "forgot" | "verify" | "restricted" | "newPassword" | "createPassword" | "done";
type Flow = "signup" | "reset";

const home = import.meta.env.BASE_URL;
const urlFor = (tab: Tab) => home + "business/" + tab + "/";
const RESEND_S = 30;

/** 9 national digits -> "70 549 55 89" */
const fmtPhone = (d: string) => [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function useCountdown(until: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until <= Date.now()) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [until]);
  return Math.max(0, Math.ceil((until - now) / 1000));
}

export default function BusinessAuth({ tab: initialTab }: { tab: Tab }) {
  const { v, t } = useLanding();
  const [step, setStep] = useState<Step>(initialTab);
  const [flow, setFlow] = useState<Flow>("signup");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(false);
  const [code, setCode] = useState("");
  const [error, setErrorState] = useState("");
  const [errField, setErrField] = useState<"" | "phone" | "password" | "code">("");
  const setError = (msg: string, field: "" | "phone" | "password" | "code" = "") => {
    setErrorState(msg);
    setErrField(msg ? field : "");
  };
  const [busy, setBusy] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [restrictedUntil, setRestrictedUntil] = useState(0);
  const resendLeft = useCountdown(resendAt);
  const restrictLeft = useCountdown(restrictedUntil);
  const firstField = useRef<HTMLInputElement>(null);

  const titleTab: Tab = step === "signup" || (step !== "login" && flow === "signup" && step !== "forgot" && step !== "newPassword") ? "signup" : "login";
  useEffect(() => {
    document.title = (titleTab === "signup" ? t("Sign up") : t("Log in")) + " — CarCat Business";
  }, [titleTab, t]);
  useEffect(() => {
    const onPop = () => setStep(location.pathname.includes("/business/signup") ? "signup" : "login");
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    setError("");
    firstField.current?.focus();
  }, [step]);
  useEffect(() => {
    if (step === "restricted" && restrictLeft === 0 && restrictedUntil) {
      setRestrictedUntil(0);
      setCode("");
      setStep("verify");
    }
  }, [step, restrictLeft, restrictedUntil]);

  const fullPhone = "+994" + phone;
  const phoneOk = phone.length === 9;
  const pwOk = password.length >= 8;

  const switchTab = (next: Tab) => {
    if (step === next) return;
    history.pushState(null, "", urlFor(next));
    setPassword("");
    setStep(next);
  };
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch {
      setError(t("Something went wrong. Please try again."));
    } finally {
      setBusy(false);
    }
  };
  const sendCode = (f: Flow) =>
    run(async () => {
      const r = await businessAuth.sendCode(fullPhone, f);
      if (!r.ok && r.restrictedUntil) {
        setRestrictedUntil(r.restrictedUntil);
        setStep("restricted");
        return;
      }
      if (!r.ok) return setError(t(r.error));
      setFlow(f);
      setCode("");
      setResendAt(Date.now() + RESEND_S * 1000);
      setStep("verify");
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (step === "login") {
      if (!phoneOk) return setError(t("Enter your 9-digit mobile number."), "phone");
      if (!password) return setError(t("Enter your password."), "password");
      return run(async () => {
        const r = await businessAuth.login(fullPhone, password);
        if (!r.ok) setError(t(r.error));
      });
    }
    if (step === "signup") {
      if (!phoneOk) return setError(t("Enter your 9-digit mobile number."), "phone");
      if (!agree) return setError(t("Please agree to the Terms of Service and Privacy Policy."));
      return sendCode("signup");
    }
    if (step === "forgot") {
      if (!phoneOk) return setError(t("Enter your 9-digit mobile number."), "phone");
      return sendCode("reset");
    }
    if (step === "verify") {
      if (code.length !== 6) return setError(t("Enter the 6-digit code."), "code");
      return run(async () => {
        const r = await businessAuth.verifyCode(fullPhone, code);
        if (!r.ok && r.restrictedUntil) {
          setRestrictedUntil(r.restrictedUntil);
          setStep("restricted");
          return;
        }
        if (!r.ok) return setError(t(r.error), "code");
        setPassword("");
        setStep(flow === "signup" ? "createPassword" : "newPassword");
      });
    }
    if (step === "newPassword" || step === "createPassword") {
      if (!pwOk) return setError(t("Use at least 8 characters."), "password");
      return run(async () => {
        const r = await businessAuth.setPassword(fullPhone, password, flow);
        if (!r.ok) return setError(t(r.error));
        setPassword("");
        setStep("done");
      });
    }
  };

  const back = () => {
    if (step === "forgot") return setStep("login");
    if (step === "verify" || step === "restricted") return setStep(flow === "signup" ? "signup" : "forgot");
    if (step === "newPassword" || step === "createPassword") return setStep("verify");
  };

  const fe = (f: string) => (errField === f ? error : undefined);
  const eye = password ? (
    <button type="button" className="ba-eye" onClick={() => setShowPw((x) => !x)} aria-label={t(showPw ? "Hide password" : "Show password")} aria-pressed={showPw}>
      {showPw ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.3 6.3C4.3 7.6 2.8 9.6 2 12c1 2.5 5 7 10 7 1.6 0 3.1-.4 4.4-1.1" /></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
      )}
    </button>
  ) : null;
  const phoneField = (
    <Input
      inputRef={firstField}
      label={t("Mobile number")}
      prefix="+994"
      placeholder="XX XXX XX XX"
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      clearable
      clearLabel={t("Clear")}
      error={fe("phone")}
      value={fmtPhone(phone)}
      onChange={(val) => { setPhone(val.replace(/\D/g, "").replace(/^994/, "").replace(/^0/, "").slice(0, 9)); if (errField === "phone") setError(""); }}
    />
  );
  const passwordField = (label: string, autoComplete: string, ref?: typeof firstField) => (
    <Input
      inputRef={ref}
      label={label}
      type={showPw ? "text" : "password"}
      autoComplete={autoComplete}
      error={fe("password")}
      end={eye}
      value={password}
      onChange={(val) => { setPassword(val); if (errField === "password") setError(""); }}
    />
  );

  const tabs = (
    <div className={"ba-tabs" + (step === "signup" ? " right" : "")} role="tablist" aria-label={t("Log in or sign up")}>
      <button type="button" role="tab" aria-selected={step === "login"} className={step === "login" ? "on" : ""} onClick={() => switchTab("login")}>{t("Log In")}</button>
      <button type="button" role="tab" aria-selected={step === "signup"} className={step === "signup" ? "on" : ""} onClick={() => switchTab("signup")}>{t("Sign Up")}</button>
    </div>
  );
  const backBtn = (
    <button type="button" className="ba-back" onClick={back}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
      {t("Back")}
    </button>
  );
  const switchLine =
    flow === "signup" && step !== "forgot" ? (
      <p className="ba-switch">{t("Already have an account?")} <button type="button" onClick={() => switchTab("login")}>{t("Log In")}</button></p>
    ) : (
      <p className="ba-switch">{t("Don't have an account?")} <button type="button" onClick={() => switchTab("signup")}>{t("Sign Up")}</button></p>
    );
  const submitBtn = (label: string, disabled = false) => (
    <button type="submit" className="ba-submit" disabled={busy || disabled}>{busy ? t("Please wait…") : label}</button>
  );
  const err = error && !errField ? <p className="ba-error" role="alert">{error}</p> : null;

  let body: ReactNode;
  if (step === "login" || step === "signup") {
    const login = step === "login";
    body = (
      <>
        <div className="ba-fade ba-head" key={"h" + step}>
          <h1>{login ? t("Welcome back") : t("Create your business account")}</h1>
          <p className="ba-sub">{login ? t("Log in to your business account with your mobile number and password") : t("Enter your mobile number to get started")}</p>
        </div>
        {tabs}
        <div className="ba-fade" key={"b" + step}>
        <div className="ba-fields">
          {phoneField}
          {login && passwordField(t("Enter your password"), "current-password")}
        </div>
        {login ? (
          <div className="ba-row-end"><button type="button" className="ba-link" onClick={() => setStep("forgot")}>{t("Forgot password?")}</button></div>
        ) : (
          <label className="ba-check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>
              {t("I agree to the")} <a href={home + "terms-of-service/"} target="_blank" rel="noopener">{t("Terms of Service")}</a> {t("and")} <a href={home + "privacy-policy/"} target="_blank" rel="noopener">{t("Privacy Policy")}</a>
            </span>
          </label>
        )}
        {err}
        {submitBtn(login ? t("Log in") : t("Sign up"))}
        </div>
      </>
    );
  } else if (step === "forgot") {
    body = (
      <>
        {backBtn}
        <h1>{t("Forgot password?")}</h1>
        <p className="ba-sub">{t("Enter your registered mobile number to reset your password")}</p>
        <div className="ba-fields">{phoneField}</div>
        {err}
        {submitBtn(t("Continue"))}
        <div className="ba-grow" />
        {switchLine}
      </>
    );
  } else if (step === "verify" || step === "restricted") {
    const locked = step === "restricted";
    body = (
      <>
        {backBtn}
        <h1>{locked ? t("Verification restricted") : t("Verify your number")}</h1>
        <p className="ba-sub">{locked ? t("You've reached the maximum number of verification attempts") : `${t("Enter the 6-digit code sent to")} +994 ${fmtPhone(phone)}`}</p>
        <div className="ba-fields">
          <Input
            inputRef={firstField}
            label={t("Enter 6-digit code")}
            placeholder="______"
            inputMode="numeric"
            autoComplete="one-time-code"
            disabled={locked}
            error={fe("code")}
            value={code}
            onChange={(val) => { setCode(val.replace(/\D/g, "").slice(0, 6)); if (errField === "code") setError(""); }}
          />
        </div>
        {locked ? (
          <div className="ba-locked" aria-live="polite">
            <span>{t("Please try again when the restriction ends")}</span>
            <strong>{mmss(restrictLeft)}</strong>
          </div>
        ) : resendLeft > 0 ? (
          <p className="ba-note">{t("Resend code in")} <strong>{mmss(resendLeft)}</strong></p>
        ) : (
          <p className="ba-note">{t("Didn't receive the code?")} <button type="button" className="ba-link" onClick={() => sendCode(flow)} disabled={busy}>{t("Resend code")}</button></p>
        )}
        {TEST_MODE && !locked && <p className="ba-test">{t("Test mode: no SMS is sent. Use code")} {TEST_CODE}</p>}
        {err}
        {submitBtn(t("Continue"), locked)}
        <div className="ba-grow" />
        {switchLine}
      </>
    );
  } else if (step === "newPassword" || step === "createPassword") {
    const create = step === "createPassword";
    body = (
      <>
        {backBtn}
        <h1>{create ? t("Create a password") : t("Create a new password")}</h1>
        <p className="ba-sub">{create ? t("Set a secure password for your business account") : t("Choose a new password for your account")}</p>
        <div className="ba-fields">{passwordField(create ? t("Enter your password") : t("Enter new password"), "new-password", firstField)}</div>
        <p className="ba-note ba-left">{t("At least 8 characters")}</p>
        {err}
        {submitBtn(create ? t("Create account") : t("Reset password"))}
        <div className="ba-grow" />
        {switchLine}
      </>
    );
  } else {
    const created = flow === "signup";
    body = (
      <div className="ba-done">
        <div className="ba-badge" aria-hidden="true">
          <i className="c1" /><i className="c2" /><i className="c3" /><i className="c4" /><i className="c5" />
          <svg width="64" height="64" viewBox="0 0 64 64"><path d="M32 3l6.5 4.6 7.9-.3 3 7.3 6.9 3.9-1 7.9 3.6 7.1-5.2 6 .1 7.9-7.6 2.2-4.4 6.6-7.8-1.6L32 61l-6.5-4.6-7.9.3-3-7.3-6.9-3.9 1-7.9L5.1 30.5l5.2-6-.1-7.9 7.6-2.2 4.4-6.6 7.8 1.6z" fill="#1a1a1a" /><path d="M22 32.5l7 7 13-14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <h1>{created ? t("Account created!") : t("Password updated!")}</h1>
        <p className="ba-sub">{created ? t("Your business account is ready. Log in to continue") : t("Your password has been successfully changed")}</p>
        <button type="button" className="ba-submit" ref={firstField as never} onClick={() => switchTab("login")}>{t("Log in")}</button>
      </div>
    );
  }

  return (
    <div className={v.rootCls + " ba-root"}>
      <header className="ba-hdr">
        <a href={home} className="ba-logo" aria-label="CarCat home">
          <img src={logo} alt="CarCat Business" width="132" height="32" />
        </a>
        <div className="ba-lang" role="group" aria-label="Language">
          {(["en", "az"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={v.lang === l} className={v.lang === l ? "on" : ""} onClick={() => v.setLang(l)}>
              {l === "en" ? "En" : "Az"}
            </button>
          ))}
        </div>
      </header>
      <main className="ba-main">
        <div className="ba-card">
          <form className="ba-form" onSubmit={submit} noValidate>
            <div className="ba-step" key={step === "signup" || step === "login" ? "tabs" : step}>{body}</div>
          </form>
          <div className="ba-photo">
            <img src={photo} alt="" />
          </div>
        </div>
      </main>
    </div>
  );
}
