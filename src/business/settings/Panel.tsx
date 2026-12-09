import { Heading, Stack, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";

/** The white card on the right of Settings (Figma: radius 20, padding 32, gap 24). */
export function Panel({ title, description, children, labelledBy }: { title?: string; description?: string; children: ReactNode; labelledBy?: string }) {
  return (
    <Stack as="section" aria-labelledby={title ? labelledBy : undefined} flex="1" minW={0} bg="surface.primary" borderRadius="20px" p={{ base: "20px", md: "32px" }} gap="24px">
      {title && (
        <Stack gap="4px">
          <Heading as="h2" id={labelledBy} textStyle="h6" color="fg.primary">
            {title}
          </Heading>
          {description && (
            <Text textStyle="prS.regular" color="fg.secondary">
              {description}
            </Text>
          )}
        </Stack>
      )}
      {children}
    </Stack>
  );
}
