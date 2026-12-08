import { Box } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { BackButton, FormError, Note, PasswordField, StepTitle, SubmitButton } from "../parts";
import type { AuthFlow } from "../useAuthFlow";
import { SwitchLine } from "./SwitchLine";

/** Create a password (new account) or a new password (reset). */
export function PasswordStep({ flow }: { flow: AuthFlow }) {
  const t = useT();
  const create = flow.step === "createPassword";
  return (
    <>
      <BackButton onClick={flow.back} />
      <StepTitle
        title={create ? t("Create a password") : t("Create a new password")}
        subtitle={create ? t("Set a secure password for your business account") : t("Choose a new password for your account")}
      />
      <PasswordField
        autoFocus
        label={create ? t("Enter your password") : t("Enter new password")}
        autoComplete="new-password"
        value={flow.password}
        onChange={flow.setPassword}
        error={flow.fieldError("password")}
      />
      <Note align="left">{t("At least 8 characters")}</Note>
      <FormError message={flow.formError} />
      <SubmitButton busy={flow.busy}>{create ? t("Create account") : t("Reset password")}</SubmitButton>
      <Box flex="1" minH="24px" />
      <SwitchLine flow={flow} toLogin={flow.purpose === "signup"} />
    </>
  );
}
