import { Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useController, useForm, type Control } from "react-hook-form";
import { DateField } from "../../../components/DateField";
import { FormDialog } from "../../../components/FormDialog";
import { GaugeIcon } from "../../../components/icons";
import { TextField } from "../../../components/TextField";
import { useLocaleContext, useT } from "../../../i18n/LocaleContext";
import { digitsOnly } from "../../form/schema";
import { itemName, type ScheduleChanges, type ScheduleItem } from "../../schedule/types";
import { apiErrorMessage } from "../../../api/errorMessage";
import { editScheduleSchema, SERVICE_YEARS } from "./schemas";

type Props = { item: ScheduleItem; mileageKm: number; onClose: () => void; onSave: (changes: ScheduleChanges) => Promise<unknown> };

const PARTNER_LOCKED = "The last service was entered by a service centre and can't be changed.";

type Values = { lastDate: string; lastKm: string; nextDate: string; nextKm: string };

/**
 * "Edit schedule": last and next service, each with a date and a mileage. Asks before discarding changes.
 * A last service entered by a partner is shown but locked.
 */
export function EditScheduleDialog({ item, mileageKm, onClose, onSave }: Props) {
  const { t, lang } = useLocaleContext();
  const locked = item.lastFromPartner && item.last !== null;
  const schema = useMemo(() => editScheduleSchema(mileageKm, locked), [mileageKm, locked]);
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
    } catch (error) {
      form.setError("root", { message: apiErrorMessage(error) });
    }
  });

  return (
    <FormDialog
      open
      title={t("Edit schedule")}
      description={locked ? `${itemName(item, lang)} · ${t(PARTNER_LOCKED)}` : itemName(item, lang)}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Save changes")}
      withCancel
      submitting={form.formState.isSubmitting}
      formError={form.formState.errors.root?.message && t(form.formState.errors.root.message)}
      dirty={form.formState.isDirty}
    >
      <Stack gap="16px">
        <ServiceDate control={form.control} name="lastDate" label={t("Last service date")} toYear={SERVICE_YEARS.now} disabled={locked} />
        <ServiceKm control={form.control} name="lastKm" label={t("Last service mileage (km)")} disabled={locked} />
        <ServiceDate control={form.control} name="nextDate" label={t("Next service date")} toYear={SERVICE_YEARS.to} />
        <ServiceKm control={form.control} name="nextKm" label={t("Next service mileage (km)")} />
      </Stack>
    </FormDialog>
  );
}

type FieldProps = { control: Control<Values, unknown, ScheduleChanges>; label: string; disabled?: boolean };

function ServiceDate({ control, name, label, toYear, disabled }: FieldProps & { name: "lastDate" | "nextDate"; toYear: number }) {
  const t = useT();
  const { field, fieldState } = useController({ control, name });
  return (
    <DateField
      ref={field.ref}
      label={label}
      value={field.value}
      fromYear={SERVICE_YEARS.from}
      toYear={toYear}
      disabled={disabled}
      onChange={field.onChange}
      error={fieldState.error?.message && t(fieldState.error.message)}
    />
  );
}

function ServiceKm({ control, name, label, disabled }: FieldProps & { name: "lastKm" | "nextKm" }) {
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
      disabled={disabled}
      value={field.value}
      onBlur={field.onBlur}
      onChange={(v) => field.onChange(digitsOnly(v, 7))}
      error={fieldState.error?.message && t(fieldState.error.message)}
    />
  );
}
