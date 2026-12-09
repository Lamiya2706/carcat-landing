import { Flex, Heading, Image, Stack, Text } from "@chakra-ui/react";
import illustration from "../../assets/business/no-service-history.webp";
import { PrimaryButton } from "../components/PrimaryButton";
import { useT } from "../i18n/LocaleContext";

/** Empty state (Figma: No service history yet) with Book a service. */
export function NoServiceHistory({ onBook }: { onBook: () => void }) {
  const t = useT();
  return (
    <Flex flex="1" direction="column" align="center" justify="center" textAlign="center" py="40px" gap="24px">
      <Image src={illustration} alt="" w="110px" h="100px" />
      <Stack gap="8px" align="center" maxW="480px">
        <Heading as="h2" textStyle={{ base: "h2", md: "h1" }} color="fg.primary">
          {t("No service history yet")}
        </Heading>
        <Text textStyle="prM.regular" color="fg.secondary">
          {t("Your completed services will appear here once your car has been serviced")}
        </Text>
      </Stack>
      <PrimaryButton px="20px" onClick={onBook}>
        {t("Book a service")}
      </PrimaryButton>
    </Flex>
  );
}
