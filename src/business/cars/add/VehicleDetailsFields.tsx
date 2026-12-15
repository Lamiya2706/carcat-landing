import { Grid, Heading, Stack, Text } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { VehicleField } from "../form/VehicleField";
import type { VehicleForm } from "../form/useVehicleForm";

type Props = {
  vehicle: VehicleForm;
  note?: string;
  /** Every field but the VIN is disabled (until a complete VIN is entered). */
  locked?: boolean;
};

/** "Vehicle details" of the Add vehicle page: 3 + 3 + 4 fields as in Figma; two columns on tablets, one on phones. */
export function VehicleDetailsFields({ vehicle, note, locked }: Props) {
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
      <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }} gap="16px">
        <VehicleField vehicle={vehicle} name="vin" />
        <VehicleField vehicle={vehicle} name="make" disabled={locked} />
        <VehicleField vehicle={vehicle} name="model" disabled={locked} />
        <VehicleField vehicle={vehicle} name="plate" disabled={locked} />
        <VehicleField vehicle={vehicle} name="engineType" disabled={locked} />
        <VehicleField vehicle={vehicle} name="mileage" disabled={locked} />
      </Grid>
      <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" }} gap="16px">
        <VehicleField vehicle={vehicle} name="engineCc" disabled={locked} />
        <VehicleField vehicle={vehicle} name="year" disabled={locked} />
        <VehicleField vehicle={vehicle} name="color" disabled={locked} />
        <VehicleField vehicle={vehicle} name="bodyType" disabled={locked} />
      </Grid>
    </Stack>
  );
}
