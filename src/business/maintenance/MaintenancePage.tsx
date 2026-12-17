import { useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { apiErrorMessage } from "../api/errorMessage";
import { CarScheduleSection } from "../cars/details/CarScheduleSection";
import { UpdateDetailsDialog } from "../cars/details/dialogs/UpdateDetailsDialog";
import { CarPickerPage } from "../cars/picker/CarPickerPage";
import { useDeleteVehicle, useUpdateVehicle } from "../cars/queries";
import type { Vehicle } from "../cars/types";
import { businessPath } from "../paths";
import { setFlash } from "../shared/flash";

/** /business/maintenance/: pick a car, then work on its service schedule (Figma: Maintenance). */
export function MaintenancePage() {
  const t = useT();
  return (
    <CarPickerPage current="maintenance" title={t("Maintenance")}>
      {(vehicle) => <CarMaintenance vehicle={vehicle} />}
    </CarPickerPage>
  );
}

/** The chosen car's schedule, with "Car details" (edit the car, or delete it) next to Update mileage. */
function CarMaintenance({ vehicle }: { vehicle: Vehicle }) {
  const t = useT();
  const [dialog, setDialog] = useState<"details" | "delete" | null>(null);
  const close = () => setDialog(null);
  const update = useUpdateVehicle(vehicle.id);
  const remove = useDeleteVehicle(vehicle.id);

  const deleteCar = () =>
    remove.mutate(undefined, {
      onSuccess: () => {
        setFlash(t("The car was deleted."));
        location.assign(businessPath("cars"));
      },
      onError: (error) => toaster.create({ title: t(apiErrorMessage(error)), type: "error" }),
    });

  return (
    <>
      <CarScheduleSection vehicle={vehicle} title={t("Car schedule")} onCarDetails={() => setDialog("details")} />
      {dialog === "details" && <UpdateDetailsDialog vehicle={vehicle} onClose={close} onSave={update.mutateAsync} onDelete={() => setDialog("delete")} />}
      <ConfirmDialog
        open={dialog === "delete"}
        title={t("Delete this car?")}
        description={t("This car and its service history will be permanently removed from your garage")}
        secondary={{ label: t("Cancel"), onClick: close }}
        primary={{ label: t("Yes, delete"), busy: remove.isPending, onClick: deleteCar }}
        onDismiss={close}
      />
    </>
  );
}
