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
import type { SchedulePart } from "../schedule/types";
import { AddScheduleDialog } from "./dialogs/AddScheduleDialog";
import { DrivetrainDialog } from "./dialogs/DrivetrainDialog";
import { EditMileageDialog } from "./dialogs/EditMileageDialog";
import { EditScheduleDialog } from "./dialogs/EditScheduleDialog";
import { UpdateDetailsDialog } from "./dialogs/UpdateDetailsDialog";
import type { RowAction } from "./ScheduleRowActions";
import { ScheduleTable } from "./ScheduleTable";
import { useVehicleDetails } from "./useVehicleDetails";
import { VehicleSummary } from "./VehicleSummary";

const myCars = businessPath("cars");

/** Which pop-up is open. */
type OpenDialog =
  | { kind: "details" }
  | { kind: "mileage" }
  | { kind: "drivetrain" }
  | { kind: "deleteCar" }
  | { kind: "addSchedule"; part: SchedulePart }
  | { kind: "editSchedule"; part: SchedulePart }
  | { kind: "deleteSchedule"; part: SchedulePart };

/** /business/cars/details/?id=…: the car, its service schedule, and the pop-ups that change them. */
export function VehicleDetailsPage() {
  const t = useT();
  const [id] = useState(vehicleIdFromLocation);
  const car = useVehicleDetails(id);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const schedule = car.scheduleActions;
  const close = () => setDialog(null);

  useEffect(() => {
    const name = car.vehicle ? `${car.vehicle.make} ${car.vehicle.model}` : t("Vehicle details");
    document.title = `${name} — CarCat Business`;
  }, [t, car.vehicle]);

  const comingSoon = (title: string) => toaster.create({ title, description: t("This screen is coming next."), type: "info" });
  const failed = () => toaster.create({ title: t("Something went wrong. Please try again."), type: "error" });

  const onRowAction = (part: SchedulePart, action: RowAction) => {
    if (action === "add") setDialog({ kind: "addSchedule", part });
    else if (action === "edit") setDialog({ kind: "editSchedule", part });
    else if (action === "delete") setDialog({ kind: "deleteSchedule", part });
    else schedule.setHidden.mutate({ part, hidden: action === "hide" }, { onError: failed });
  };

  const deleteCar = () =>
    car.deleteVehicle.mutate(undefined, {
      onSuccess: () => {
        setFlash(t("The car was deleted."));
        location.assign(myCars);
      },
      onError: failed,
    });

  const deleteSchedule = (part: SchedulePart) => schedule.remove.mutate(part, { onSuccess: close, onError: failed });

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

        {car.status === "ready" && car.vehicle && car.schedule && (
          <>
            <VehicleSummary vehicle={car.vehicle} onChangeDriver={() => comingSoon(t("Change driver"))} />

            <Stack as="section" aria-labelledby="schedule-title" gap="24px" mt="8px">
              <Flex justify="space-between" align="flex-end" gap="16px" wrap="wrap">
                <Stack gap="4px">
                  <Heading as="h2" id="schedule-title" textStyle="h4" color="fg.primary">
                    {t("Car schedule")}
                  </Heading>
                  <Text textStyle="prS.regular" color="fg.secondary">
                    {t("Track service history and mileage until your next service.")}
                  </Text>
                </Stack>
                <Flex gap="8px">
                  <SecondaryButton onClick={() => setDialog({ kind: "mileage" })}>{t("Update mileage")}</SecondaryButton>
                  <PrimaryButton px="20px" onClick={() => setDialog({ kind: "drivetrain" })}>
                    {t("Set drivetrain")}
                  </PrimaryButton>
                </Flex>
              </Flex>
              <Box bg="surface.primary" borderRadius="card" p="16px">
                <ScheduleTable items={car.schedule.items} mileageKm={car.vehicle.mileageKm} onBook={() => comingSoon(t("Book service"))} onAction={onRowAction} />
              </Box>
            </Stack>

            {dialog?.kind === "details" && <UpdateDetailsDialog vehicle={car.vehicle} onClose={close} onSave={car.updateVehicle.mutateAsync} />}
            {dialog?.kind === "mileage" && <EditMileageDialog currentKm={car.vehicle.mileageKm} onClose={close} onSave={car.updateMileage.mutateAsync} />}
            {dialog?.kind === "drivetrain" && <DrivetrainDialog value={car.schedule.drivetrain} onClose={close} onSave={schedule.setDrivetrain.mutateAsync} />}
            {dialog?.kind === "addSchedule" && (
              <AddScheduleDialog part={dialog.part} mileageKm={car.vehicle.mileageKm} onClose={close} onSave={(input) => schedule.add.mutateAsync({ part: dialog.part, input })} />
            )}
            {dialog?.kind === "editSchedule" && (
              <EditScheduleDialog
                item={car.schedule.items.find((i) => i.part === dialog.part)!}
                mileageKm={car.vehicle.mileageKm}
                onClose={close}
                onSave={(changes) => schedule.edit.mutateAsync({ part: dialog.part, changes })}
              />
            )}
            <ConfirmDialog
              open={dialog?.kind === "deleteSchedule"}
              title={t("Delete schedule?")}
              description={t("Are you sure you want to delete this schedule?")}
              secondary={{ label: t("Cancel"), onClick: close }}
              primary={{ label: t("Yes, delete"), busy: schedule.remove.isPending, onClick: () => dialog?.kind === "deleteSchedule" && deleteSchedule(dialog.part) }}
              onDismiss={close}
            />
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
