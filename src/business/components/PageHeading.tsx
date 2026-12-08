import { Flex, Heading, Stack, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";

type Props = { title: string; subtitle?: string; action?: ReactNode };

/** Page title (H2), optional subtitle and a primary action on the right. */
export function PageHeading({ title, subtitle, action }: Props) {
  return (
    <Flex justify="space-between" align="flex-start" gap="16px" wrap="wrap">
      <Stack gap="8px">
        <Heading as="h1" textStyle="h2" color="fg.primary">
          {title}
        </Heading>
        {subtitle && (
          <Text textStyle="prS.regular" color="fg.secondary">
            {subtitle}
          </Text>
        )}
      </Stack>
      {action}
    </Flex>
  );
}
