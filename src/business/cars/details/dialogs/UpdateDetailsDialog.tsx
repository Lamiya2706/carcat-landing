import { Button, Grid, Stack } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { FormDialog } from "../../../components/FormDialog";
import { useT } from "../../../i18n/LocaleContext";
import { formFieldFor, valuesFromVehicle } from "../../form/schema";
import { useVehicleForm } from "../../form/useVehicleForm";
import { VehicleField } from "../../form/VehicleField";
import type { NewVehicle, SaveVehicleResult, Vehicle } from "../../types";

type Props = {
  vehicle: Vehicle;
  onClose: () => void;
  onSave: (changes: NewVehicle) => Promise<SaveVehicleResult>;
  /** Shows "Delete car" under the buttons (Figma: Car details pop-up on Maintenance). */
  onDelete?: () => void;
};

/** "Car details": the Add vehicle fields, filled in, in the Figma pop-up layout (4 full rows, then pairs). */
export function UpdateDetailsDialog({ vehicle: car, onClose, onSave, onDelete }: Props) {
  const t = useT();
  const initial = useMemo(() => valuesFromVehicle(car), [car]);
  const vehicle = useVehicleForm(initial, "edit");
  const { form } = vehicle;
  const [formError, setFormError] = useState("");

  const submit = form.handleSubmit(async (changes) => {
    setFormError("");
    if (!form.formState.isDirty) return onClose();
    try {
      const result = await onSave(changes);
      if (result.ok) return onClose();
      const field = formFieldFor(result.field);
      if (field) form.setError(field, { message: result.error }, { shouldFocus: true });
      else setFormError(result.error);
    } catch {
      setFormError("Something went wrong. Please try again.");
    }
  });

  return (
    <FormDialog
      open
      title={t("Car details")}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Save changes")}
      withCancel
      submitting={form.formState.isSubmitting}
      formError={formError && t(formError)}
      dirty={form.formState.isDirty}
      footer={
        onDelete && (
          <Button type="button" variant="ghost" h="40px" px="16px" borderRadius="full" color="fg.error" textStyle="prM.semibold" _hover={{ bg: "surface.primary" }} onClick={onDelete}>
            {t("Delete car")}
          </Button>
        )
      }
    >
      <Stack gap="16px">
        {/* the VIN identifies the car, so it cannot be changed here */}
        <VehicleField vehicle={vehicle} name="vin" inDialog disabled />
        <VehicleField vehicle={vehicle} name="make" inDialog />
        <VehicleField vehicle={vehicle} name="model" inDialog />
        <VehicleField vehicle={vehicle} name="plate" inDialog />
        <Grid templateColumns={{ base: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" }} gap="16px">
          <VehicleField vehicle={vehicle} name="engineCc" inDialog />
          <VehicleField vehicle={vehicle} name="engineType" inDialog />
          <VehicleField vehicle={vehicle} name="bodyType" inDialog />
          <VehicleField vehicle={vehicle} name="year" inDialog />
          <VehicleField vehicle={vehicle} name="color" inDialog />
          <VehicleField vehicle={vehicle} name="mileage" inDialog />
        </Grid>
      </Stack>
    </FormDialog>
  );
}
