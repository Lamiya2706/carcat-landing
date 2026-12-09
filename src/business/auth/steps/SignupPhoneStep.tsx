import { Box } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { BackButton, FormError, PhoneField, StepTitle, SubmitButton } from "../parts";
import type { AuthFlow } from "../useAuthFlow";
import { CompanyNameField } from "./CompanyFields";
import { SwitchLine } from "./SwitchLine";

/** Sign up, second step (Figma "Enter your mobile number"): the found company name and the phone that gets the code. */
export function SignupPhoneStep({ flow }: { flow: AuthFlow }) {
  const t = useT();
  return (
    <>
      <BackButton onClick={flow.back} />
      <StepTitle title={t("Enter your mobile number")} subtitle={t("We'll send you a verification code to confirm your number")} />
      <Box display="flex" flexDirection="column" gap="14px">
        <CompanyNameField value={flow.companyName} />
        <PhoneField autoFocus value={flow.phone} onChange={flow.setPhone} error={flow.fieldError("phone")} />
      </Box>
      <FormError message={flow.formError} />
      <SubmitButton busy={flow.busy}>{t("Continue")}</SubmitButton>
      <Box flex="1" minH="24px" />
      <SwitchLine flow={flow} toLogin />
    </>
  );
}
