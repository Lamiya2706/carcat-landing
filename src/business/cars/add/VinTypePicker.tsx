import { Box, chakra, Flex, Image, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import special from "../../../assets/business/vin-special.webp";
import standard from "../../../assets/business/vin-standard.webp";
import { useT } from "../../i18n/LocaleContext";
import type { VinType } from "../types";

const TYPES: { value: VinType; title: string; hint: string; example: string; image: string }[] = [
  { value: "standard", title: "Standard", hint: "Find the VIN on your car's door frame.", example: "1HGCM82633A004352", image: standard },
  { value: "special", title: "Special", hint: "Shorter VINs for JDM and some older vehicles.", example: "V46W-0102345", image: special },
];

/** "VIN type": two radio cards with an illustration of where to find the number (Figma: VIN type radio choice). */
export function VinTypePicker({ value, onChange }: { value: VinType; onChange: (value: VinType) => void }) {
  const t = useT();
  return (
    <chakra.fieldset border={0} p={0} m={0} minW={0}>
      <chakra.legend p={0} mb="16px" fontSize="18px" lineHeight="24px" fontWeight="700" color="fg.primary">
        {t("VIN type")}
      </chakra.legend>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="16px">
        {TYPES.map((type) => {
          const checked = value === type.value;
          return (
            <chakra.label
              key={type.value}
              display="flex"
              alignItems="center"
              gap="20px"
              minH={{ base: "auto", sm: "176px" }}
              p="20px"
              bg="surface.primary"
              borderRadius="20px"
              borderWidth="1.5px"
              borderColor={checked ? "border.primary" : "transparent"}
              cursor="pointer"
              transition="border-color .2s"
              _hover={checked ? undefined : { borderColor: "border.secondary" }}
              _focusWithin={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
            >
              <chakra.input
                type="radio"
                name="vinType"
                value={type.value}
                checked={checked}
                onChange={() => onChange(type.value)}
                position="absolute"
                opacity={0}
                w="1px"
                h="1px"
              />
              <Stack gap="8px" flex="1" minW={0}>
                <Flex align="center" gap="8px">
                  <RadioDot checked={checked} />
                  <Text textStyle="prM.semibold" color="fg.primary">
                    {t(type.title)}
                  </Text>
                </Flex>
                <Text textStyle="prS.regular" color="fg.secondary">
                  {t(type.hint)}
                </Text>
                <Text textStyle="prS.regular" color="fg.secondary">
                  {t("e.g.")} {type.example}
                </Text>
              </Stack>
              <Image src={type.image} alt="" w={{ base: "140px", "2xl": "197px" }} h="auto" flexShrink={0} display={{ base: "none", xl: "block" }} />
            </chakra.label>
          );
        })}
      </SimpleGrid>
    </chakra.fieldset>
  );
}

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <Box
      as="span"
      w="20px"
      h="20px"
      borderRadius="full"
      borderWidth="1.5px"
      borderColor={checked ? "fg.primary" : "border.primary"}
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      aria-hidden="true"
    >
      {checked && <Box w="10px" h="10px" borderRadius="full" bg="fg.primary" />}
    </Box>
  );
}
