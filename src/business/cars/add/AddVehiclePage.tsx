import { Button, chakra, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { useEffect } from "react";
import { AppShell } from "../../components/AppShell";
import { ArrowLeftIcon } from "../../components/icons";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useT } from "../../i18n/LocaleContext";
import { businessPath, vehicleDetailsPath } from "../../paths";
import { CarAddedDialog } from "./CarAddedDialog";
import { useAddVehicleForm } from "./useAddVehicleForm";
import { VehicleDetailsFields } from "./VehicleDetailsFields";
import { VinTypePicker } from "./VinTypePicker";

const myCars = businessPath("cars");

/** /business/cars/add/: VIN type, vehicle details and the "Car added successfully" pop-up. */
export function AddVehiclePage() {
  const t = useT();
  const form = useAddVehicleForm();

  useEffect(() => {
    document.title = `${t("Add vehicle")} — CarCat Business`;
  }, [t]);

  const viewCar = () => form.added && location.assign(vehicleDetailsPath(form.added.id));

  return (
    <AppShell current="cars" trail={[t("Workspace"), t("My Cars")]}>
      <chakra.form onSubmit={form.submit} noValidate display="flex" flexDirection="column" gap="24px">
        <Flex justify="space-between" align="flex-start" gap="16px">
          <Stack gap="4px">
            <chakra.a href={myCars} display="inline-flex" alignItems="center" gap="4px" textStyle="prS.medium" color="fg.primary" _hover={{ textDecoration: "underline" }}>
              <ArrowLeftIcon size={14} />
              {t("My Cars")}
            </chakra.a>
            <Heading as="h1" textStyle="h2" color="fg.primary">
              {t("Add vehicle")}
            </Heading>
          </Stack>
          <Button asChild minW="120px" h="48px" px="16px" borderRadius="full" bg="surface.primary" color="fg.primary" textStyle="prM.semibold" _hover={{ bg: "surface.field" }}>
            <a href={myCars}>{t("Cancel")}</a>
          </Button>
        </Flex>

        <VinTypePicker
          value={form.vehicle.vinType}
          onChange={(v) => {
            form.vehicle.form.setValue("vinType", v);
            form.vehicle.recheck("vin");
          }}
        />
        <VehicleDetailsFields
          vehicle={form.vehicle}
          locked={!form.vinComplete}
          note={
            !form.vinComplete
              ? t("Enter the full VIN first, then fill in the other details.")
              : form.checkingVin
                ? t("Looking up the VIN…")
                : form.filledFromVin
                  ? t("We filled in what we found for this VIN. Check the details before adding the car.")
                  : undefined
          }
        />

        <Flex direction="column" align="flex-end" gap="12px">
          {form.formError && (
            <Text role="alert" fontSize="13px" color="fg.danger">
              {t(form.formError)}
            </Text>
          )}
          <PrimaryButton type="submit" minW="160px" w={{ base: "full", sm: "auto" }} disabled={form.submitting}>
            {form.submitting ? t("Please wait…") : t("Add vehicle")}
          </PrimaryButton>
        </Flex>
      </chakra.form>

      <CarAddedDialog vehicle={form.added} onViewCar={viewCar} onAddAnother={form.reset} />
    </AppShell>
  );
}
