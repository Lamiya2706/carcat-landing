import { Box, Flex, Heading, Spinner, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { PrimaryButton } from "../../components/PrimaryButton";
import { SecondaryButton } from "../../components/SecondaryButton";
import { toaster } from "../../components/toaster";
import { useT } from "../../i18n/LocaleContext";
import { useSchedule, useScheduleActions, useUpdateMileage } from "../queries";
import type { SchedulePart } from "../schedule/types";
import type { Vehicle } from "../types";
import { AddScheduleDialog } from "./dialogs/AddScheduleDialog";
import { DrivetrainDialog } from "./dialogs/DrivetrainDialog";
import { EditMileageDialog } from "./dialogs/EditMileageDialog";
import { EditScheduleDialog } from "./dialogs/EditScheduleDialog";
import type { RowAction } from "./ScheduleRowActions";
import { ScheduleTable } from "./ScheduleTable";

/** Which schedule pop-up is open. */
type OpenDialog =
  | { kind: "mileage" }
  | { kind: "drivetrain" }
  | { kind: "addSchedule"; part: SchedulePart }
  | { kind: "editSchedule"; part: SchedulePart }
  | { kind: "deleteSchedule"; part: SchedulePart };

type Props = {
  vehicle: Vehicle;
  /** Heading level and wording differ between Vehicle details (a section) and Maintenance (the page's subject). */
  title: string;
  titleId?: string;
};

/**
 * "Car schedule": Update mileage, Set drivetrain, the schedule table and the pop-ups that change it.
 * Shared by Vehicle details and Maintenance, so both stay in step.
 */
export function CarScheduleSection({ vehicle, title, titleId = "schedule-title" }: Props) {
  const t = useT();
  const schedule = useSchedule(vehicle.id);
  const actions = useScheduleActions(vehicle.id);
  const updateMileage = useUpdateMileage(vehicle.id);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);

  const comingSoon = (name: string) => toaster.create({ title: name, description: t("This screen is coming next."), type: "info" });
  const failed = () => toaster.create({ title: t("Something went wrong. Please try again."), type: "error" });

  const onRowAction = (part: SchedulePart, action: RowAction) => {
    if (action === "add") setDialog({ kind: "addSchedule", part });
    else if (action === "edit") setDialog({ kind: "editSchedule", part });
    else if (action === "delete") setDialog({ kind: "deleteSchedule", part });
    else actions.setHidden.mutate({ part, hidden: action === "hide" }, { onError: failed });
  };

  const deleteSchedule = (part: SchedulePart) => actions.remove.mutate(part, { onSuccess: close, onError: failed });
  const data = schedule.data;

  return (
    <Stack as="section" aria-labelledby={titleId} gap="24px">
      <Flex justify="space-between" align="flex-end" gap="16px" wrap="wrap">
        <Stack gap="4px">
          <Heading as="h2" id={titleId} textStyle="h4" color="fg.primary">
            {title}
          </Heading>
          <Text textStyle="prS.regular" color="fg.secondary">
            {t("Track service history and mileage until your next service.")}
          </Text>
        </Stack>
        <Flex gap="8px">
          <SecondaryButton onClick={() => setDialog({ kind: "mileage" })}>{t("Update mileage")}</SecondaryButton>
          <PrimaryButton px="20px" disabled={!data} onClick={() => setDialog({ kind: "drivetrain" })}>
            {t("Set drivetrain")}
          </PrimaryButton>
        </Flex>
      </Flex>

      <Box bg="surface.primary" borderRadius="card" p="16px">
        {schedule.isPending && (
          <Flex justify="center" py="48px">
            <Spinner size="lg" color="fg.secondary" aria-label={t("Loading the schedule")} />
          </Flex>
        )}
        {schedule.isError && (
          <Stack align="center" gap="12px" py="48px" role="alert" textAlign="center">
            <Text textStyle="prM.regular" color="fg.secondary">
              {t("We couldn't load the schedule.")}
            </Text>
            <SecondaryButton onClick={() => schedule.refetch()}>{t("Try again")}</SecondaryButton>
          </Stack>
        )}
        {data && <ScheduleTable items={data.items} mileageKm={vehicle.mileageKm} onBook={() => comingSoon(t("Book service"))} onAction={onRowAction} />}
      </Box>

      {dialog?.kind === "mileage" && <EditMileageDialog currentKm={vehicle.mileageKm} onClose={close} onSave={updateMileage.mutateAsync} />}
      {data && dialog?.kind === "drivetrain" && <DrivetrainDialog value={data.drivetrain} onClose={close} onSave={actions.setDrivetrain.mutateAsync} />}
      {dialog?.kind === "addSchedule" && (
        <AddScheduleDialog part={dialog.part} mileageKm={vehicle.mileageKm} onClose={close} onSave={(input) => actions.add.mutateAsync({ part: dialog.part, input })} />
      )}
      {data && dialog?.kind === "editSchedule" && (
        <EditScheduleDialog
          item={data.items.find((i) => i.part === dialog.part)!}
          mileageKm={vehicle.mileageKm}
          onClose={close}
          onSave={(changes) => actions.edit.mutateAsync({ part: dialog.part, changes })}
        />
      )}
      <ConfirmDialog
        open={dialog?.kind === "deleteSchedule"}
        title={t("Delete schedule?")}
        description={t("Are you sure you want to delete this schedule?")}
        secondary={{ label: t("Cancel"), onClick: close }}
        primary={{ label: t("Yes, delete"), busy: actions.remove.isPending, onClick: () => dialog?.kind === "deleteSchedule" && deleteSchedule(dialog.part) }}
        onDismiss={close}
      />
    </Stack>
  );
}
