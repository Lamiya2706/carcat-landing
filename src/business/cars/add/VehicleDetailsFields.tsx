import { Grid, Heading, Stack, Text } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { VehicleField } from "../form/VehicleField";
import type { VehicleForm } from "../form/useVehicleForm";

/** "Vehicle details" of the Add vehicle page: 3 + 3 + 4 fields as in Figma; one column on phones. */
export function VehicleDetailsFields({ vehicle, note }: { vehicle: VehicleForm; note?: string }) {
  const t = useT();
  return (
    <Stack gap="16px">
      <Heading as="h2" fontSize="18px" lineHeight="24px" fontWeight="700" color="fg.primary">
        {t("Vehicle details")}
      </Heading>
      {note && (
        <Text m={0} mt="-8px" textStyle="prS.regular" color="fg.secondary" aria-live="polite">
          {note}
        </Text>
      )}
      <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap="16px">
        <VehicleField vehicle={vehicle} name="vin" />
        <VehicleField vehicle={vehicle} name="make" />
        <VehicleField vehicle={vehicle} name="model" />
        <VehicleField vehicle={vehicle} name="plate" />
        <VehicleField vehicle={vehicle} name="engineType" />
        <VehicleField vehicle={vehicle} name="mileage" />
      </Grid>
      <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }} gap="16px">
        <VehicleField vehicle={vehicle} name="engineCc" />
        <VehicleField vehicle={vehicle} name="year" />
        <VehicleField vehicle={vehicle} name="color" />
        <VehicleField vehicle={vehicle} name="bodyType" />
      </Grid>
    </Stack>
  );
}
