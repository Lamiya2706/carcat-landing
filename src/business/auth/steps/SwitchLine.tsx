import { Text } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { TextButton } from "../parts";
import type { AuthFlow } from "../useAuthFlow";

/** "Already have an account? Log In" / "Don't have an account? Sign Up" at the bottom of a step. */
export function SwitchLine({ flow, toLogin }: { flow: AuthFlow; toLogin: boolean }) {
  const t = useT();
  return (
    <Text m={0} textAlign="center" fontSize="13px" color="fg.secondary">
      {toLogin ? t("Already have an account?") : t("Don't have an account?")}{" "}
      <TextButton fontSize="13px" onClick={() => flow.switchTab(toLogin ? "login" : "signup")}>
        {toLogin ? t("Log In") : t("Sign Up")}
      </TextButton>
    </Text>
  );
}
