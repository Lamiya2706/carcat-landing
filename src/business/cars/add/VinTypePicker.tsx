import { Box, chakra, Flex, Image, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import special from "../../../assets/business/vin-special.webp";
import standard from "../../../assets/business/vin-standard.webp";
import { useT } from "../../i18n/LocaleContext";
import type { VinType } from "../types";

/** `lineAt`: where the drawing's pointer line starts, as a share of its width; the example label sits over it. */
const TYPES: { value: VinType; title: string; hint: string; example: string; image: string; lineAt: number }[] = [
  { value: "standard", title: "Standard", hint: "Find the VIN on your car's door frame.", example: "1HGCM82633A004352", image: standard, lineAt: 0.363 },
  { value: "special", title: "Special", hint: "Shorter VINs for JDM and some older vehicles.", example: "V46W-0102345", image: special, lineAt: 0.372 },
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
              // tablets: the drawing goes under the text; wide screens: beside it
              flexDirection={{ base: "column", xl: "row" }}
              alignItems={{ base: "stretch", xl: "center" }}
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
                {/* the example sits on the drawing, which phones don't show */}
                <Text textStyle="prS.regular" color="fg.secondary" display={{ base: "block", sm: "none" }}>
                  {t("e.g.")} {type.example}
                </Text>
              </Stack>
              <VinIllustration image={type.image} example={`${t("e.g.")} ${type.example}`} lineAt={type.lineAt} />
            </chakra.label>
          );
        })}
      </SimpleGrid>
    </chakra.fieldset>
  );
}

/** Figma 7239:33843: a line drawing of where the VIN is, with the example VIN in a label at the end of its pointer line. */
function VinIllustration({ image, example, lineAt }: { image: string; example: string; lineAt: number }) {
  return (
    <Box position="relative" w={{ base: "200px", xl: "180px", "2xl": "210px" }} flexShrink={0} alignSelf={{ base: "center", xl: "auto" }} pt="16px" display={{ base: "none", sm: "block" }} aria-hidden="true">
      <Text
        as="span"
        position="absolute"
        top={0}
        left={`${lineAt * 100}%`}
        transform="translateX(-50%)"
        whiteSpace="nowrap"
        px="6px"
        py="1px"
        bg="surface.primary"
        borderWidth="1px"
        borderColor="fg.primary"
        borderRadius="4px"
        fontSize="10px"
        lineHeight="14px"
        fontWeight="600"
        color="fg.primary"
      >
        {example}
      </Text>
      <Image src={image} alt="" w="full" h="auto" />
    </Box>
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
