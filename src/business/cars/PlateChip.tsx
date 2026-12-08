import { Flex, Text } from "@chakra-ui/react";

/** Azerbaijani number plate: flag and "AZ" on the left, the number on the right (Figma: cell/plate). */
export function PlateChip({ plate }: { plate: string }) {
  return (
    <Flex
      display="inline-flex"
      align="center"
      gap="6px"
      h="30px"
      pl="8px"
      pr="10px"
      py="4px"
      bg="surface.primary"
      borderWidth="1px"
      borderColor="border.primary"
      borderRadius="8px"
    >
      <Flex direction="column" align="center" gap="1px" aria-hidden="true">
        <svg width="12" height="8" viewBox="0 0 12 8" style={{ borderRadius: 1 }}>
          <rect width="12" height="2.67" fill="#00B5E2" />
          <rect y="2.67" width="12" height="2.67" fill="#EF3340" />
          <rect y="5.33" width="12" height="2.67" fill="#509E2F" />
        </svg>
        <Text as="span" fontSize="8px" lineHeight="8px" fontWeight="700" color="fg.primary">
          AZ
        </Text>
      </Flex>
      <Text as="span" textStyle="prS.medium" color="fg.primary" letterSpacing="0.02em" whiteSpace="nowrap">
        {plate}
      </Text>
    </Flex>
  );
}
