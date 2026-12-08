import { Box } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { BackButton, FormError, PhoneField, StepTitle, SubmitButton } from "../parts";
import type { AuthFlow } from "../useAuthFlow";
import { SwitchLine } from "./SwitchLine";

export function ForgotStep({ flow }: { flow: AuthFlow }) {
  const t = useT();
  return (
    <>
      <BackButton onClick={flow.back} />
      <StepTitle title={t("Forgot password?")} subtitle={t("Enter your registered mobile number to reset your password")} />
      <PhoneField autoFocus value={flow.phone} onChange={flow.setPhone} error={flow.fieldError("phone")} />
      <FormError message={flow.formError} />
      <SubmitButton busy={flow.busy}>{t("Continue")}</SubmitButton>
      <Box flex="1" minH="24px" />
      <SwitchLine flow={flow} toLogin={false} />
    </>
  );
}
