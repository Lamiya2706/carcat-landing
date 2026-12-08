import { Flex } from "@chakra-ui/react";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useT } from "../../i18n/LocaleContext";
import { StepTitle } from "../parts";
import type { AuthFlow } from "../useAuthFlow";
import { SuccessBadge } from "../../components/SuccessBadge";

export function DoneStep({ flow }: { flow: AuthFlow }) {
  const t = useT();
  const created = flow.purpose === "signup";
  return (
    <Flex flex="1" direction="column" justify="center" textAlign="center">
      <SuccessBadge />
      <StepTitle
        title={created ? t("Account created!") : t("Password updated!")}
        subtitle={created ? t("Your business account is ready. Log in to continue") : t("Your password has been successfully changed")}
      />
      <PrimaryButton autoFocus type="button" mt="28px" h="54px" w="full" onClick={() => flow.switchTab("login")}>
        {t("Log in")}
      </PrimaryButton>
    </Flex>
  );
}
