import { Box, Button, Flex, Image, Stack, Text } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { CarPhoto } from "../CarPhoto";
import { CopyVin } from "../CopyVin";
import { useAutoCarPhoto, useCarPhoto } from "../queries";
import { PlateChip } from "../PlateChip";
import type { NewVehicle, SaveVehicleResult, Vehicle } from "../types";
import { EditableFacts } from "./EditableFacts";

type Props = {
  vehicle: Vehicle;
  onChangeDriver: () => void;
  onSave: (changes: NewVehicle) => Promise<SaveVehicleResult>;
  onEditMileage: () => void;
};

/** Current driver and "Change"; hidden until drivers exist in the backend (Lamiya, 2026-12-15). */
const SHOW_DRIVER = false;

/** The car card at the top of Vehicle details: photo, name, VIN, plate, driver and the key facts. */
export function VehicleSummary({ vehicle: v, onChangeDriver, onSave, onEditMileage }: Props) {
  const t = useT();
  const photo = useCarPhoto(v.id);
  useAutoCarPhoto(v.id);
  const hasPicture = Boolean(photo.data) || Boolean(v.imageUrl);

  return (
    <Box as="section" aria-label={t("Car")} bg="surface.primary" borderRadius="card" p="24px">
      <Flex gap="24px" align={{ base: "stretch", md: "flex-start" }} direction={{ base: "column", md: "row" }} wrap={{ md: "wrap" }}>
        <Flex position="relative" w={{ base: "full", md: "320px" }} h={{ base: "200px", md: "190px" }} flexShrink={0} borderRadius="16px" overflow="hidden" align="center" justify="center" bg={hasPicture ? undefined : "surface.secondary"}>
          <CarPhoto vehicle={v} iconSize={48} loaderSize={72} alt={`${v.make} ${v.model}`} w="full" h="full" />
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

        {SHOW_DRIVER && <DriverBlock vehicle={v} onChangeDriver={onChangeDriver} />}
      </Flex>

      <EditableFacts vehicle={v} onSave={onSave} onEditMileage={onEditMileage} />
    </Box>
  );
}

function DriverBlock({ vehicle: v, onChangeDriver }: { vehicle: Vehicle; onChangeDriver: () => void }) {
  const t = useT();
  return (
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
  );
}
