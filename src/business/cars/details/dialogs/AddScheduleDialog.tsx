import { Checkbox, Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useController, useForm, type Control } from "react-hook-form";
import { DateField } from "../../../components/DateField";
import { FormDialog } from "../../../components/FormDialog";
import { GaugeIcon, GearboxIcon } from "../../../components/icons";
import { SelectField } from "../../../components/SelectField";
import { TextField } from "../../../components/TextField";
import { useT } from "../../../i18n/LocaleContext";
import { digitsOnly } from "../../form/schema";
import { PARTS, TRANSMISSION_TYPES } from "../../schedule/catalog";
import type { NewSchedule, SchedulePart } from "../../schedule/types";
import { addScheduleSchema, SERVICE_YEARS } from "./schemas";

type Props = { part: SchedulePart; mileageKm: number; onClose: () => void; onSave: (input: NewSchedule) => Promise<unknown> };

type Values = { transmission: string; lastDate: string; lastKm: string; never: boolean };
const EMPTY: Values = { transmission: "", lastDate: "", lastKm: "", never: false };

/** "Add schedule": when the item was last serviced, or "Never serviced". Transmission oil also asks for the gearbox. */
export function AddScheduleDialog({ part, mileageKm, onClose, onSave }: Props) {
  const t = useT();
  const needsTransmission = part === "transmissionOil";
  const schema = useMemo(() => addScheduleSchema(mileageKm, needsTransmission), [mileageKm, needsTransmission]);
  const form = useForm<Values, unknown, NewSchedule>({ resolver: zodResolver(schema), defaultValues: EMPTY, reValidateMode: "onChange" });
  const never = form.watch("never");

  const submit = form.handleSubmit(async (input) => {
    try {
      await onSave(input);
      onClose();
    } catch {
      form.setError("root", { message: "Something went wrong. Please try again." });
    }
  });

  return (
    <FormDialog
      open
      title={t("Add schedule")}
      description={t(PARTS[part].label)}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Add")}
      submitting={form.formState.isSubmitting}
      formError={form.formState.errors.root?.message && t(form.formState.errors.root.message)}
      dirty={form.formState.isDirty}
    >
      <Stack gap="16px">
        {needsTransmission && <TransmissionField control={form.control} />}
        <LastServiceFields control={form.control} disabled={never} />
        <NeverServiced control={form.control} />
      </Stack>
    </FormDialog>
  );
}

function TransmissionField({ control }: { control: Control<Values, unknown, NewSchedule> }) {
  const t = useT();
  const { field, fieldState } = useController({ control, name: "transmission" });
  return (
    <SelectField
      ref={field.ref}
      label={t("Transmission type")}
      icon={<GearboxIcon size={24} />}
      portalled={false}
      options={TRANSMISSION_TYPES.map((o) => ({ value: o.value, label: t(o.label) }))}
      value={field.value}
      onChange={field.onChange}
      error={fieldState.error?.message && t(fieldState.error.message)}
    />
  );
}

function LastServiceFields({ control, disabled }: { control: Control<Values, unknown, NewSchedule>; disabled: boolean }) {
  const t = useT();
  const date = useController({ control, name: "lastDate" });
  const km = useController({ control, name: "lastKm" });
  const err = (message?: string) => (!disabled && message ? t(message) : undefined);
  return (
    <>
      <DateField
        ref={date.field.ref}
        label={t("Last service date")}
        value={date.field.value}
        fromYear={SERVICE_YEARS.from}
        toYear={SERVICE_YEARS.now}
        disabled={disabled}
        onChange={date.field.onChange}
        error={err(date.fieldState.error?.message)}
      />
      <TextField
        ref={km.field.ref}
        variant="white"
        icon={<GaugeIcon size={24} />}
        label={t("Last service mileage (km)")}
        inputMode="numeric"
        suffix="km"
        disabled={disabled}
        value={km.field.value}
        onBlur={km.field.onBlur}
        onChange={(v) => km.field.onChange(digitsOnly(v, 7))}
        error={err(km.fieldState.error?.message)}
      />
    </>
  );
}

function NeverServiced({ control }: { control: Control<Values, unknown, NewSchedule> }) {
  const t = useT();
  const { field } = useController({ control, name: "never" });
  return (
    <Checkbox.Root checked={field.value} onCheckedChange={(e) => field.onChange(e.checked === true)} colorPalette="gray" gap="10px" alignSelf="flex-start">
      <Checkbox.HiddenInput />
      <Checkbox.Control borderRadius="6px" borderColor="border.primary" _checked={{ bg: "action.primary", borderColor: "action.primary" }} />
      <Checkbox.Label textStyle="prM.regular" color="fg.secondary">
        {t("Never serviced")}
      </Checkbox.Label>
    </Checkbox.Root>
  );
}
