import { Box, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { PrimaryButton } from "../components/PrimaryButton";
import { useT } from "../i18n/LocaleContext";
import { Panel } from "./Panel";
import type { Policy } from "./policies";

/** Privacy policy or Terms: the text scrolls inside the card, "I understand" goes back to Profile. */
export function PolicyPanel({ policy, onDone }: { policy: Policy; onDone: () => void }) {
  const t = useT();
  const id = `policy-${policy.title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <Panel>
      <Box as="article" aria-labelledby={id} maxH={{ base: "none", lg: "560px" }} overflowY={{ base: "visible", lg: "auto" }} pr={{ lg: "16px" }} tabIndex={0} outline="none">
        <Stack gap="20px">
          <Stack gap="8px">
            <Heading as="h2" id={id} textStyle="h3" color="fg.primary">
              {t(policy.title)}
            </Heading>
            <Stack gap={0}>
              {policy.intro.map((p) => (
                <Text key={p} textStyle="prM.regular" color="fg.secondary">
                  {t(p)}
                </Text>
              ))}
              <Text textStyle="prM.regular" color="fg.secondary">
                {t(policy.updated)}
              </Text>
            </Stack>
          </Stack>
          {policy.sections.map((section) => (
            <Stack key={section.title} gap="8px">
              <Heading as="h3" textStyle="h6" color="fg.primary">
                {t(section.title)}
              </Heading>
              <Stack gap={0}>
                {section.paragraphs.map((p) => (
                  <Text key={p} textStyle="prM.regular" color="fg.secondary">
                    {t(p)}
                  </Text>
                ))}
              </Stack>
            </Stack>
          ))}
        </Stack>
      </Box>
      <Flex justify="flex-end">
        <PrimaryButton px="20px" h="44px" onClick={onDone}>
          {t("I understand")}
        </PrimaryButton>
      </Flex>
    </Panel>
  );
}
