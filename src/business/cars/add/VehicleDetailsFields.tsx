import { Grid, Heading, Stack } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { VehicleField } from "../form/VehicleField";
import type { VehicleFields } from "../form/useVehicleFields";

/** "Vehicle details" of the Add vehicle page: 3 + 3 + 4 fields as in Figma; one column on phones. */
export function VehicleDetailsFields({ fields }: { fields: VehicleFields }) {
  const t = useT();
  return (
    <Stack gap="16px">
      <Heading as="h2" fontSize="18px" lineHeight="24px" fontWeight="700" color="fg.primary">
        {t("Vehicle details")}
      </Heading>
      <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap="16px">
        <VehicleField fields={fields} name="vin" />
        <VehicleField fields={fields} name="make" />
        <VehicleField fields={fields} name="model" />
        <VehicleField fields={fields} name="plate" />
        <VehicleField fields={fields} name="fuel" />
        <VehicleField fields={fields} name="mileage" />
      </Grid>
      <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }} gap="16px">
        <VehicleField fields={fields} name="engineCc" />
        <VehicleField fields={fields} name="year" />
        <VehicleField fields={fields} name="color" />
        <VehicleField fields={fields} name="bodyType" />
      </Grid>
    </Stack>
  );
}
