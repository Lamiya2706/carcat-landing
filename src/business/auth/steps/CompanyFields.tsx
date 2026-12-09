import { Stack, Text } from "@chakra-ui/react";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/LocaleContext";
import type { AuthFlow } from "../useAuthFlow";

/**
 * Sign up, first step (Figma "Enter your VOEN to identify your business"): the TIN, and the company /
 * owner name that the TIN lookup fills in. The name can't be typed.
 */
export function CompanyFields({ flow }: { flow: AuthFlow }) {
  const t = useT();
  const lookupProblem = flow.taxpayerProblem ? t(flow.taxpayerProblem) : undefined;
  return (
    <Stack gap="14px">
      <TextField
        autoFocus
        label={t("Enter your TIN")}
        inputMode="numeric"
        autoComplete="off"
        clearable
        clearLabel={t("Clear")}
        error={flow.fieldError("taxNumber") ?? lookupProblem}
        value={flow.taxNumber}
        onChange={flow.setTaxNumber}
      />
      <Stack gap="6px">
        <CompanyNameField value={flow.lookingUpTaxpayer ? t("Looking up the TIN…") : flow.companyName} />
        <Text m={0} px="4px" fontSize="12px" color="fg.secondary">
          {t("This field will be filled automatically")}
        </Text>
      </Stack>
    </Stack>
  );
}

/** The company / owner name from the TIN: read-only, greyed out until it is known. */
export function CompanyNameField({ value }: { value: string }) {
  const t = useT();
  return <TextField label={t("Company / Business owner name")} value={value} onChange={() => {}} readOnly disabled={!value} tabIndex={value ? 0 : -1} />;
}
