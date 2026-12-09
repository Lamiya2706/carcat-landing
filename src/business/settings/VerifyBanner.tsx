import { Flex, Image, Stack, Text } from "@chakra-ui/react";
import illustration from "../../assets/business/verify-identity.webp";
import { PrimaryButton } from "../components/PrimaryButton";
import { useT } from "../i18n/LocaleContext";

/** "Verify your identity" strip above the Settings columns, shown until the company is verified. */
export function VerifyBanner({ onVerify }: { onVerify: () => void }) {
  const t = useT();
  return (
    <Flex as="section" aria-label={t("Verify your identity")} align="center" gap="16px" bg="surface.primary" borderRadius="20px" px="16px" py="12px" wrap={{ base: "wrap", sm: "nowrap" }}>
      <Image src={illustration} alt="" w="64px" h="48px" objectFit="contain" flexShrink={0} />
      <Stack gap="4px" flex="1" minW="160px">
        <Text textStyle="prM.semibold" color="fg.primary">
          {t("Verify your identity")}
        </Text>
        <Text textStyle="prS.regular" color="fg.secondary">
          {t("Unlock all features and secure your profile")}
        </Text>
      </Stack>
      <PrimaryButton h="44px" px="20px" onClick={onVerify}>
        {t("Verify now")}
      </PrimaryButton>
    </Flex>
  );
}
