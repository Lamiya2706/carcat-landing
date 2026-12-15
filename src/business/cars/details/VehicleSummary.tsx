import { Box, Button, Flex, Grid, Image, Stack, Text } from "@chakra-ui/react";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { CarPhoto } from "../CarPhoto";
import { CopyVin } from "../CopyVin";
import { useAutoCarPhoto, useCarPhoto } from "../queries";
import { formatLitres, formatMileage } from "../format";
import { PlateChip } from "../PlateChip";
import type { Vehicle } from "../types";

type Props = { vehicle: Vehicle; onChangeDriver: () => void };


/** The car card at the top of Vehicle details: photo, name, VIN, plate, driver and the key facts. */
export function VehicleSummary({ vehicle: v, onChangeDriver }: Props) {
  const { t, lang } = useLocaleContext();
  const photo = useCarPhoto(v.id);
  useAutoCarPhoto(v.id);
  const hasPicture = Boolean(photo.data) || Boolean(v.imageUrl);

  const facts = [
    { label: "Current mileage", value: formatMileage(v.mileageKm, lang) },
    { label: "Engine type", value: v.engineType ? t(v.engineType) : "—" },
    { label: "Engine capacity", value: formatLitres(v.engineCc) },
    { label: "Year", value: v.year ? String(v.year) : "—" },
    { label: "Body type", value: v.bodyType ? t(v.bodyType) : "—" },
    { label: "Color", value: v.color ? t(v.color) : "—" },
  ];

  return (
    <Box as="section" aria-label={t("Car")} bg="surface.primary" borderRadius="card" p="24px">
      <Flex gap="24px" align={{ base: "stretch", md: "flex-start" }} direction={{ base: "column", md: "row" }} wrap={{ md: "wrap" }}>
        <Flex position="relative" w={{ base: "full", md: "240px" }} h="130px" flexShrink={0} borderRadius="16px" overflow="hidden" align="center" justify="center" bg={hasPicture ? undefined : "surface.secondary"}>
          <CarPhoto vehicle={v} iconSize={48} loaderSize={72} alt={`${v.make} ${v.model}`} maxW="240px" w="full" h="130px" />
          {v.serviceBadges?.[0] && <Image src={v.serviceBadges[0].imageUrl} alt={`${t("Service achievement badge")}: ${v.serviceBadges[0].name}`} position="absolute" top="0" left="6px" w="21px" h="32px" />}
        </Flex>

        <Stack gap="8px" flex="1 1 240px" minW={0} pt={{ md: "4px" }}>
          <Text as="h2" textStyle="h4" color="fg.primary" lineClamp={2}>
            {v.make} {v.model}
          </Text>
          <CopyVin vin={v.vin} label="VIN:" textStyle="prS.regular" />
          <Box>
            <PlateChip plate={v.plate} />
          </Box>
        </Stack>

        <Flex align="center" gap="16px" flexShrink={0}>
          <Flex align="center" gap="12px">
            {v.driver?.avatarUrl ? (
              <Image src={v.driver.avatarUrl} alt="" w="40px" h="40px" borderRadius="full" objectFit="cover" bg="surface.secondary" />
            ) : (
              <Box w="40px" h="40px" borderRadius="full" bg="surface.field" />
            )}
            <Stack gap={0}>
              <Text textStyle="prM.semibold" color="fg.primary">
                {v.driver?.name ?? t("No driver yet")}
              </Text>
              <Text textStyle="caption.regular" color="fg.secondary">
                {t("Current driver")}
              </Text>
            </Stack>
          </Flex>
          <Button h="40px" px="16px" borderRadius="full" bg="surface.field" color="fg.primary" textStyle="prM.semibold" _hover={{ bg: "surface.fieldHover" }} onClick={onChangeDriver}>
            {t("Change")}
          </Button>
        </Flex>
      </Flex>

      <Grid
        as="dl"
        templateColumns={{ base: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", lg: "repeat(6, 1fr)" }}
        gap="16px"
        mt="24px"
        pt="24px"
        borderTopWidth="1px"
        borderColor="border.secondary"
      >
        {facts.map((f) => (
          <Stack key={f.label} gap="2px" minW={0}>
            <Text as="dt" textStyle="caption.regular" color="fg.label">
              {t(f.label)}
            </Text>
            <Text as="dd" textStyle="prM.regular" color="fg.primary" truncate>
              {f.value}
            </Text>
          </Stack>
        ))}
      </Grid>
    </Box>
  );
}
