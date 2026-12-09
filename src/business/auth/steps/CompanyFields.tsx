import { Stack, Text } from "@chakra-ui/react";
import { useEffect } from "react";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/LocaleContext";
import { useTaxpayer } from "../registration/queries";
import { describeRegistrationError } from "../registration/registrationErrors";
import type { AuthFlow } from "../useAuthFlow";

/**
 * Optional tax number (VÖEN) and company name on sign up. A full tax number is looked up and
 * fills in the company name, unless the person already typed one.
 */
export function CompanyFields({ flow }: { flow: AuthFlow }) {
  const t = useT();
  const lookup = useTaxpayer(flow.taxNumber);
  const { suggestCompanyName } = flow;
  const foundName = lookup.data?.taxNumber === flow.taxNumber ? lookup.data.name : undefined;

  useEffect(() => {
    if (foundName) suggestCompanyName(foundName);
    // suggestCompanyName changes every render; the name is what matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foundName]);

  const hint = lookup.isFetching
    ? t("Looking up the TIN…")
    : lookup.isError
      ? t(describeRegistrationError(lookup.error).message)
      : foundName
        ? `${t("Registered as")} ${foundName}`
        : "";

  return (
    <Stack gap="14px">
      <Stack gap="6px">
        <TextField
          label={t("TIN, optional")}
          placeholder="1234567891"
          inputMode="numeric"
          autoComplete="off"
          clearable
          clearLabel={t("Clear")}
          error={flow.fieldError("taxNumber")}
          value={flow.taxNumber}
          onChange={flow.setTaxNumber}
        />
        {hint && !flow.fieldError("taxNumber") && (
          <Text m={0} px="4px" fontSize="12px" color={lookup.isError ? "fg.danger" : "fg.secondary"} aria-live="polite">
            {hint}
          </Text>
        )}
      </Stack>
      <TextField
        label={t("Company name, optional")}
        autoComplete="organization"
        clearable
        clearLabel={t("Clear")}
        error={flow.fieldError("companyName")}
        value={flow.companyName}
        onChange={flow.setCompanyName}
      />
    </Stack>
  );
}
