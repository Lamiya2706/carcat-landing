import { Box, Button, chakra, Flex, Heading, Spinner, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { AppShell } from "../../components/AppShell";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { ArrowLeftIcon } from "../../components/icons";
import { PrimaryButton } from "../../components/PrimaryButton";
import { SecondaryButton } from "../../components/SecondaryButton";
import { toaster } from "../../components/toaster";
import { useT } from "../../i18n/LocaleContext";
import { businessPath, vehicleIdFromLocation } from "../../paths";
import { setFlash } from "../../shared/flash";
import { CarScheduleSection } from "./CarScheduleSection";
import { EditMileageDialog } from "./dialogs/EditMileageDialog";
import { UpdateDetailsDialog } from "./dialogs/UpdateDetailsDialog";
import { useVehicleDetails } from "./useVehicleDetails";
import { VehicleSummary } from "./VehicleSummary";

const myCars = businessPath("cars");

/** Which pop-up is open. */
type OpenDialog = { kind: "details" } | { kind: "deleteCar" } | { kind: "mileage" };

/** /business/cars/details/?id=…: the car, its service schedule, and the pop-ups that change them. */
export function VehicleDetailsPage() {
  const t = useT();
  const [id] = useState(vehicleIdFromLocation);
  const car = useVehicleDetails(id);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);

  useEffect(() => {
    const name = car.vehicle ? `${car.vehicle.make} ${car.vehicle.model}` : t("Vehicle details");
    document.title = `${name} — CarCat Business`;
  }, [t, car.vehicle]);

  const comingSoon = (title: string) => toaster.create({ title, description: t("This screen is coming next."), type: "info" });
  const failed = () => toaster.create({ title: t("Something went wrong. Please try again."), type: "error" });

  const deleteCar = () =>
    car.deleteVehicle.mutate(undefined, {
      onSuccess: () => {
        setFlash(t("The car was deleted."));
        location.assign(myCars);
      },
      onError: failed,
    });

  return (
    <AppShell current="cars" trail={[t("Workspace"), t("My Cars"), t("Vehicle details")]}>
      <Stack gap="24px">
        <Flex justify="space-between" align="flex-end" gap="16px" wrap="wrap">
          <Stack gap="4px">
            <chakra.a href={myCars} display="inline-flex" alignItems="center" gap="4px" textStyle="prS.medium" color="fg.primary" _hover={{ textDecoration: "underline" }}>
              <ArrowLeftIcon size={14} />
              {t("My Cars")}
            </chakra.a>
            <Heading as="h1" textStyle="h2" color="fg.primary">
              {t("Vehicle details")}
            </Heading>
          </Stack>
          {car.status === "ready" && (
            <Flex gap="8px" align="center">
              <SecondaryButton onClick={() => setDialog({ kind: "details" })}>{t("Update details")}</SecondaryButton>
              <Button variant="ghost" h="48px" px="20px" borderRadius="full" color="fg.error" textStyle="prM.semibold" _hover={{ bg: "surface.primary" }} onClick={() => setDialog({ kind: "deleteCar" })}>
                {t("Delete car")}
              </Button>
            </Flex>
          )}
        </Flex>

        {car.status === "loading" && (
          <Flex justify="center" py="80px">
            <Spinner size="lg" color="fg.secondary" aria-label={t("Loading the car")} />
          </Flex>
        )}

        {(car.status === "notFound" || car.status === "error") && (
          <Stack align="center" gap="12px" py="80px" role="alert" textAlign="center">
            <Text textStyle="prM.regular" color="fg.secondary">
              {car.status === "notFound" ? t("We couldn't find this car. It may have been deleted.") : t("We couldn't load this car.")}
            </Text>
            {car.status === "error" ? (
              <SecondaryButton onClick={car.reload}>{t("Try again")}</SecondaryButton>
            ) : (
              <PrimaryButton asChild>
                <a href={myCars}>{t("Back to My Cars")}</a>
              </PrimaryButton>
            )}
          </Stack>
        )}

        {car.status === "ready" && car.vehicle && (
          <>
            <VehicleSummary
              vehicle={car.vehicle}
              onChangeDriver={() => comingSoon(t("Change driver"))}
              onSave={car.updateVehicle.mutateAsync}
              onEditMileage={() => setDialog({ kind: "mileage" })}
            />
            <Box mt="8px">
              <CarScheduleSection vehicle={car.vehicle} title={t("Car schedule")} />
            </Box>

            {dialog?.kind === "mileage" && <EditMileageDialog currentKm={car.vehicle.mileageKm} onClose={close} onSave={car.updateMileage.mutateAsync} />}
            {dialog?.kind === "details" && <UpdateDetailsDialog vehicle={car.vehicle} onClose={close} onSave={car.updateVehicle.mutateAsync} />}
            <ConfirmDialog
              open={dialog?.kind === "deleteCar"}
              title={t("Delete this car?")}
              description={t("This car and its service history will be permanently removed from your garage")}
              secondary={{ label: t("Cancel"), onClick: close }}
              primary={{ label: t("Yes, delete"), busy: car.deleteVehicle.isPending, onClick: deleteCar }}
              onDismiss={close}
            />
          </>
        )}
      </Stack>
    </AppShell>
  );
}
