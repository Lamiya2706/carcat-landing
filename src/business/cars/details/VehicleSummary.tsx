import { Box, Button, Flex, Grid, Image, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { ImageAddIcon } from "../../components/icons";
import { toaster } from "../../components/toaster";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { CarPhoto } from "../CarPhoto";
import { CopyVin } from "../CopyVin";
import { useCarPhoto, useGenerateCarPhoto } from "../queries";
import { apiErrorMessage } from "../../api/errorMessage";
import { formatLitres, formatMileage } from "../format";
import { PlateChip } from "../PlateChip";
import type { Vehicle } from "../types";

type Props = { vehicle: Vehicle; onChangeDriver: () => void };

/** How long to keep looking for a new AI photo after asking for one. */
const PHOTO_WAIT_MS = 3 * 60_000;

/** The car card at the top of Vehicle details: photo, name, VIN, plate, driver and the key facts. */
export function VehicleSummary({ vehicle: v, onChangeDriver }: Props) {
  const { t, lang } = useLocaleContext();
  const photo = useCarPhoto(v.id);
  const generate = useGenerateCarPhoto(v.id);
  // after asking for a photo, look for it every few seconds for a while
  const [pollUntil, setPollUntil] = useState(0);
  const polling = pollUntil > 0;
  useEffect(() => {
    if (!pollUntil) return;
    const timer = setTimeout(() => setPollUntil(0), pollUntil - Date.now());
    return () => clearTimeout(timer);
  }, [pollUntil]);
  const hasPhoto = Boolean(photo.data);
  const hasPicture = hasPhoto || Boolean(v.imageUrl);

  const generatePhoto = () =>
    generate.mutate(undefined, {
      onSuccess: (queued) => {
        toaster.create({ title: t(queued.message), type: "info" });
        setPollUntil(Date.now() + PHOTO_WAIT_MS);
      },
      onError: (error) => toaster.create({ title: t(apiErrorMessage(error)), type: "error" }),
    });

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
      <Flex gap="24px" align={{ base: "stretch", md: "flex-start" }} direction={{ base: "column", md: "row" }}>
        <Stack gap="8px" w={{ base: "full", md: "240px" }} flexShrink={0} align="center">
          <Flex position="relative" w="full" h="130px" borderRadius="16px" align="center" justify="center" bg={hasPicture ? undefined : "surface.secondary"}>
            <CarPhoto vehicle={v} iconSize={48} poll={polling} alt={`${v.make} ${v.model}`} maxW="240px" w="full" h="130px" />
            {v.serviceBadges?.[0] && <Image src={v.serviceBadges[0].imageUrl} alt={`${t("Service achievement badge")}: ${v.serviceBadges[0].name}`} position="absolute" top="0" left="6px" w="21px" h="32px" />}
          </Flex>
          <Button
            size="xs"
            variant="ghost"
            borderRadius="full"
            color="fg.secondary"
            textStyle="caption.regular"
            gap="6px"
            disabled={generate.isPending || polling}
            onClick={generatePhoto}
          >
            <ImageAddIcon size={16} />
            {polling ? t("Your photo is being prepared") : hasPhoto ? t("New AI photo") : t("Make an AI photo")}
          </Button>
        </Stack>

        <Stack gap="8px" flex="1" minW={0} pt={{ md: "4px" }}>
          <Text as="h2" textStyle="h4" color="fg.primary" truncate>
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
