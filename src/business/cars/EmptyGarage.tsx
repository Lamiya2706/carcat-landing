import { chakra, Flex, Heading, Image, Stack, Text } from "@chakra-ui/react";
import addCar from "../../assets/business/add-car.webp";
import coveredCar from "../../assets/business/covered-car.webp";
import { ChevronRightIcon } from "../components/icons";
import { useT } from "../i18n/LocaleContext";

/** Empty state of My Cars: covered car, "Complete your garage" and the add-car card. */
export function EmptyGarage({ onAddCar }: { onAddCar: () => void }) {
  const t = useT();
  return (
    <Flex flex="1" direction="column" align="center" justify="center" textAlign="center" py="40px">
      <Image src={coveredCar} alt="" w={{ base: "300px", md: "512px" }} maxW="full" h="auto" />
      <Stack gap="8px" mt="24px" align="center">
        <Heading as="h2" textStyle={{ base: "h2", md: "h1" }} color="fg.primary">
          {t("Complete your garage")}
        </Heading>
        <Text textStyle="prM.regular" color="fg.secondary">
          {t("Add your first vehicle to start managing your business garage")}
        </Text>
      </Stack>
      <chakra.button
        type="button"
        onClick={onAddCar}
        mt="32px"
        w="full"
        maxW="400px"
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        gap="16px"
        p="20px"
        bg="surface.primary"
        borderRadius="16px"
        textAlign="left"
        cursor="pointer"
        transition="transform .2s, box-shadow .2s"
        _hover={{ transform: "translateY(-1px)", boxShadow: "0 12px 30px -20px rgba(0,0,0,.25)" }}
        _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
      >
        <Flex align="center" gap="16px">
          <Image src={addCar} alt="" w="52px" h="36px" objectFit="contain" />
          <Stack gap="2px">
            <Text textStyle="prM.semibold" color="fg.primary">
              {t("Add your car")}
            </Text>
            <Text textStyle="prS.regular" color="fg.secondary">
              {t("Bring your car into your garage")}
            </Text>
          </Stack>
        </Flex>
        <ChevronRightIcon size={24} />
      </chakra.button>
    </Flex>
  );
}
