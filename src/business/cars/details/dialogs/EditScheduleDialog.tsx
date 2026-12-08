import { Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useController, useForm, type Control } from "react-hook-form";
import { DateField } from "../../../components/DateField";
import { FormDialog } from "../../../components/FormDialog";
import { GaugeIcon } from "../../../components/icons";
import { TextField } from "../../../components/TextField";
import { useT } from "../../../i18n/LocaleContext";
import { digitsOnly } from "../../form/schema";
import { PARTS } from "../../schedule/catalog";
import type { ScheduleChanges, ScheduleItem } from "../../schedule/types";
import { editScheduleSchema, SERVICE_YEARS } from "./schemas";

type Props = { item: ScheduleItem; mileageKm: number; onClose: () => void; onSave: (changes: ScheduleChanges) => Promise<unknown> };

type Values = { lastDate: string; lastKm: string; nextDate: string; nextKm: string };

/** "Edit schedule": last and next service, each with a date and a mileage. Asks before discarding changes. */
export function EditScheduleDialog({ item, mileageKm, onClose, onSave }: Props) {
  const t = useT();
  const schema = useMemo(() => editScheduleSchema(mileageKm), [mileageKm]);
  const form = useForm<Values, unknown, ScheduleChanges>({
    resolver: zodResolver(schema),
    reValidateMode: "onChange",
    defaultValues: {
      lastDate: item.last?.date ?? "",
      lastKm: item.last ? String(item.last.km) : "",
      nextDate: item.next?.date ?? "",
      nextKm: item.next ? String(item.next.km) : "",
    },
  });

  const submit = form.handleSubmit(async (changes) => {
    try {
      await onSave(changes);
      onClose();
    } catch {
      form.setError("root", { message: "Something went wrong. Please try again." });
    }
  });

  return (
    <FormDialog
      open
      title={t("Edit schedule")}
      description={t(PARTS[item.part].label)}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Save changes")}
      withCancel
      submitting={form.formState.isSubmitting}
      formError={form.formState.errors.root?.message && t(form.formState.errors.root.message)}
      dirty={form.formState.isDirty}
    >
      <Stack gap="16px">
        <ServiceDate control={form.control} name="lastDate" label={t("Last service date")} toYear={SERVICE_YEARS.now} />
        <ServiceKm control={form.control} name="lastKm" label={t("Last service mileage (km)")} />
        <ServiceDate control={form.control} name="nextDate" label={t("Next service date")} toYear={SERVICE_YEARS.to} />
        <ServiceKm control={form.control} name="nextKm" label={t("Next service mileage (km)")} />
      </Stack>
    </FormDialog>
  );
}

function ServiceDate({ control, name, label, toYear }: { control: Control<Values, unknown, ScheduleChanges>; name: "lastDate" | "nextDate"; label: string; toYear: number }) {
  const t = useT();
  const { field, fieldState } = useController({ control, name });
  return (
    <DateField
      ref={field.ref}
      label={label}
      value={field.value}
      fromYear={SERVICE_YEARS.from}
      toYear={toYear}
      onChange={field.onChange}
      error={fieldState.error?.message && t(fieldState.error.message)}
    />
  );
}

function ServiceKm({ control, name, label }: { control: Control<Values, unknown, ScheduleChanges>; name: "lastKm" | "nextKm"; label: string }) {
  const t = useT();
  const { field, fieldState } = useController({ control, name });
  return (
    <TextField
      ref={field.ref}
      variant="white"
      icon={<GaugeIcon size={24} />}
      label={label}
      inputMode="numeric"
      suffix="km"
      value={field.value}
      onBlur={field.onBlur}
      onChange={(v) => field.onChange(digitsOnly(v, 7))}
      error={fieldState.error?.message && t(fieldState.error.message)}
    />
  );
}
