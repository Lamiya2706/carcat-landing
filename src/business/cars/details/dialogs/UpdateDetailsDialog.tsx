import { Grid, Stack } from "@chakra-ui/react";
import { useMemo, useState, type FormEvent } from "react";
import { FormDialog } from "../../../components/FormDialog";
import { useT } from "../../../i18n/LocaleContext";
import { useAsyncAction } from "../../../shared/useAsyncAction";
import { VehicleField } from "../../form/VehicleField";
import { useVehicleFields } from "../../form/useVehicleFields";
import { formFieldFor, toNewVehicle, valuesFromVehicle } from "../../form/validation";
import type { NewVehicle, SaveVehicleResult, Vehicle } from "../../types";

type Props = { vehicle: Vehicle; onClose: () => void; onSave: (changes: NewVehicle) => Promise<SaveVehicleResult> };

/** "Update details": the Add vehicle fields, filled in, in the Figma pop-up layout (4 full rows, then pairs). */
export function UpdateDetailsDialog({ vehicle, onClose, onSave }: Props) {
  const t = useT();
  const initial = useMemo(() => valuesFromVehicle(vehicle), [vehicle]);
  const fields = useVehicleFields(initial, "edit");
  const [formError, setFormError] = useState("");
  const action = useAsyncAction();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!fields.validateAll()) return;
    if (!fields.dirty) return onClose();
    await action.run(async () => {
      const result = await onSave(toNewVehicle(fields.values));
      if (result.ok) return onClose();
      const field = formFieldFor(result.field);
      if (field) fields.setFieldError(field, result.error);
      else setFormError(result.error);
    });
  };

  const error = formError || action.error;
  return (
    <FormDialog
      open
      title={t("Update details")}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Save changes")}
      withCancel
      submitting={action.pending}
      formError={error && t(error)}
      dirty={fields.dirty}
    >
      <Stack gap="16px">
        <VehicleField fields={fields} name="vin" inDialog />
        <VehicleField fields={fields} name="make" inDialog />
        <VehicleField fields={fields} name="model" inDialog />
        <VehicleField fields={fields} name="plate" inDialog />
        <Grid templateColumns={{ base: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" }} gap="16px">
          <VehicleField fields={fields} name="engineCc" inDialog />
          <VehicleField fields={fields} name="fuel" inDialog />
          <VehicleField fields={fields} name="bodyType" inDialog />
          <VehicleField fields={fields} name="year" inDialog />
          <VehicleField fields={fields} name="color" inDialog />
          <VehicleField fields={fields} name="mileage" inDialog />
        </Grid>
      </Stack>
    </FormDialog>
  );
}
