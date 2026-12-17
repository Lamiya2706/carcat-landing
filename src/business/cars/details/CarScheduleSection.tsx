import { Box, Flex, Heading, Spinner, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { apiErrorMessage } from "../../api/errorMessage";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { RefreshIcon } from "../../components/icons";
import { PrimaryButton } from "../../components/PrimaryButton";
import { SecondaryButton } from "../../components/SecondaryButton";
import { toaster } from "../../components/toaster";
import { useT } from "../../i18n/LocaleContext";
import { useSchedule, useScheduleActions, useUpdateMileage } from "../queries";
import type { Vehicle } from "../types";
import { AddScheduleDialog } from "./dialogs/AddScheduleDialog";
import { EditMileageDialog } from "./dialogs/EditMileageDialog";
import { EditScheduleDialog } from "./dialogs/EditScheduleDialog";
import type { RowAction } from "./ScheduleRowActions";
import { ScheduleTable } from "./ScheduleTable";

/** Which schedule pop-up is open. */
type OpenDialog = { kind: "mileage" } | { kind: "recalculate" } | { kind: "addSchedule"; itemId: string } | { kind: "editSchedule"; itemId: string };

type Props = {
  vehicle: Vehicle;
  /** Heading level and wording differ between Vehicle details (a section) and Maintenance (the page's subject). */
  title: string;
  titleId?: string;
  /** Shows a "Car details" button before Update mileage (Maintenance). */
  onCarDetails?: () => void;
};

/**
 * "Car schedule": Update mileage, Recalculate, the schedule table and the pop-ups that change it.
 * Shared by Vehicle details and Maintenance, so both stay in step.
 */
export function CarScheduleSection({ vehicle, title, titleId = "schedule-title", onCarDetails }: Props) {
  const t = useT();
  const schedule = useSchedule(vehicle.id);
  const actions = useScheduleActions(vehicle.id);
  const updateMileage = useUpdateMileage(vehicle.id);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);

  const comingSoon = (name: string) => toaster.create({ title: name, description: t("This screen is coming next."), type: "info" });
  const failed = (error: unknown) => toaster.create({ title: t(apiErrorMessage(error)), type: "error" });

  const onRowAction = (itemId: string, action: RowAction) => {
    if (action === "add") setDialog({ kind: "addSchedule", itemId });
    else if (action === "edit") setDialog({ kind: "editSchedule", itemId });
    else actions.setHidden.mutate({ itemId, hidden: action === "hide" }, { onError: failed });
  };

  const recalculate = () =>
    actions.recalculate.mutate(undefined, {
      onSuccess: () => toaster.create({ title: t("The schedule was recalculated."), type: "success" }),
      onError: failed,
    });

  const data = schedule.data;
  const item = (id: string) => data?.items.find((i) => i.id === id);
  const addItem = dialog?.kind === "addSchedule" ? item(dialog.itemId) : undefined;
  const editItem = dialog?.kind === "editSchedule" ? item(dialog.itemId) : undefined;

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
        <Flex gap="8px" wrap="wrap">
          {onCarDetails && <SecondaryButton onClick={onCarDetails}>{t("Car details")}</SecondaryButton>}
          <SecondaryButton onClick={() => setDialog({ kind: "mileage" })}>{t("Update mileage")}</SecondaryButton>
          <PrimaryButton px="20px" disabled={!data || actions.recalculate.isPending} aria-busy={actions.recalculate.isPending || undefined} onClick={() => setDialog({ kind: "recalculate" })}>
            {actions.recalculate.isPending ? t("Please wait…") : t("Recalculate")}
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
        {data && data.items.length === 0 && (
          <Stack align="center" gap="12px" py="48px" textAlign="center">
            <Text textStyle="prM.regular" color="fg.secondary">
              {t("This car has no service schedule yet.")}
            </Text>
            <PrimaryButton px="20px" disabled={actions.recalculate.isPending} onClick={recalculate}>
              {t("Calculate schedule")}
            </PrimaryButton>
          </Stack>
        )}
        {data && data.items.length > 0 && (
          <ScheduleTable items={data.items} mileageKm={vehicle.mileageKm} onBook={() => comingSoon(t("Book service"))} onAction={onRowAction} />
        )}
      </Box>

      <ConfirmDialog
        open={dialog?.kind === "recalculate"}
        icon={<RefreshIcon size={24} />}
        title={t("Recalculate the schedule?")}
        description={t("Next services are worked out again from the current mileage. Dates and distances you set may change.")}
        secondary={{ label: t("Cancel"), onClick: close }}
        primary={{
          label: t("Recalculate"),
          onClick: () => {
            close();
            recalculate();
          },
        }}
        onDismiss={close}
      />
      {dialog?.kind === "mileage" && <EditMileageDialog currentKm={vehicle.mileageKm} onClose={close} onSave={updateMileage.mutateAsync} />}
      {addItem && (
        <AddScheduleDialog item={addItem} mileageKm={vehicle.mileageKm} onClose={close} onSave={(input) => actions.add.mutateAsync({ itemId: addItem.id, input })} />
      )}
      {editItem && (
        <EditScheduleDialog item={editItem} mileageKm={vehicle.mileageKm} onClose={close} onSave={(changes) => actions.edit.mutateAsync({ itemId: editItem.id, changes })} />
      )}
    </Stack>
  );
}
