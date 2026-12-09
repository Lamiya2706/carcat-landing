import { Box, Stack, Text } from "@chakra-ui/react";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/LocaleContext";
import { COUNTRY_CODE, formatPhone } from "../../shared/phone";
import { formatMmSs } from "../../shared/useCountdown";
import { TEST_CODE, TEST_MODE } from "../authService";
import { BackButton, FormError, Note, StepTitle, SubmitButton, TextButton } from "../parts";
import type { AuthFlow } from "../useAuthFlow";
import { SwitchLine } from "./SwitchLine";

/** Enter the SMS code; becomes "Verification restricted" with a countdown after too many wrong codes. */
export function VerifyStep({ flow }: { flow: AuthFlow }) {
  const t = useT();
  const locked = flow.step === "restricted";
  return (
    <>
      <BackButton onClick={flow.back} />
      <StepTitle
        title={locked ? t("Verification restricted") : t("Verify your number")}
        subtitle={
          locked
            ? t("You've reached the maximum number of verification attempts")
            : `${t("Enter the 6-digit code sent to")} ${COUNTRY_CODE} ${formatPhone(flow.phone)}`
        }
      />
      <TextField
        autoFocus
        label={t("Enter 6-digit code")}
        placeholder="______"
        inputMode="numeric"
        autoComplete="one-time-code"
        disabled={locked}
        error={flow.fieldError("code")}
        value={flow.code}
        onChange={flow.setCode}
      />
      {locked ? (
        <Stack align="center" gap="6px" mt="16px" fontSize="14px" fontWeight="500" aria-live="polite">
          <span>{t("Please try again when the restriction ends")}</span>
          <Text as="strong" fontSize="18px">
            {formatMmSs(flow.restrictLeft)}
          </Text>
        </Stack>
      ) : (
        <>
          {flow.purpose === "signup" && (
            <Note>
              {flow.codeExpired ? (
                t("This code has expired. Request a new one.")
              ) : (
                <>
                  {t("The code is valid for")} <strong>{formatMmSs(flow.codeLeft)}</strong>
                </>
              )}
            </Note>
          )}
          {flow.resendLeft > 0 ? (
            <Note>
              {t("Resend code in")} <strong>{formatMmSs(flow.resendLeft)}</strong>
            </Note>
          ) : (
            <Note>
              {t("Didn't receive the code?")}{" "}
              <TextButton fontSize="13px" onClick={flow.resendCode} disabled={flow.busy}>
                {t("Resend code")}
              </TextButton>
            </Note>
          )}
        </>
      )}
      {TEST_MODE && !locked && flow.purpose !== "signup" && (
        <Text mt="10px" textAlign="center" fontSize="12px" color="#b45309" bg="#fff7e6" borderRadius="8px" px="8px" py="6px">
          {t("Test mode: no SMS is sent. Use code")} {TEST_CODE}
        </Text>
      )}
      <FormError message={flow.formError} />
      <SubmitButton busy={flow.busy} disabled={locked || flow.codeExpired}>
        {t("Continue")}
      </SubmitButton>
      <Box flex="1" minH="24px" />
      <SwitchLine flow={flow} toLogin={flow.purpose === "signup"} />
    </>
  );
}
