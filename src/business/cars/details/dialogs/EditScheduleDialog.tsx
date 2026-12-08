import { Stack } from "@chakra-ui/react";
import { useState, type FormEvent } from "react";
import { DateField } from "../../../components/DateField";
import { FormDialog } from "../../../components/FormDialog";
import { GaugeIcon } from "../../../components/icons";
import { TextField } from "../../../components/TextField";
import { useT } from "../../../i18n/LocaleContext";
import type { IsoDate } from "../../../shared/dates";
import { useAsyncAction } from "../../../shared/useAsyncAction";
import { digitsOnly } from "../../form/validation";
import { PARTS } from "../../schedule/catalog";
import type { ScheduleChanges, ScheduleItem } from "../../schedule/types";
import { checkLastService, checkNextService, SERVICE_YEARS, type ServiceErrors } from "./scheduleValidation";

type Props = { item: ScheduleItem; mileageKm: number; onClose: () => void; onSave: (changes: ScheduleChanges) => Promise<void> };

type Values = { lastDate: IsoDate | ""; lastKm: string; nextDate: IsoDate | ""; nextKm: string };

/** "Edit schedule": last and next service, each with a date and a mileage. Asks before discarding changes. */
export function EditScheduleDialog({ item, mileageKm, onClose, onSave }: Props) {
  const t = useT();
  const initial: Values = {
    lastDate: item.last?.date ?? "",
    lastKm: item.last ? String(item.last.km) : "",
    nextDate: item.next?.date ?? "",
    nextKm: item.next ? String(item.next.km) : "",
  };
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<ServiceErrors>({});
  const action = useAsyncAction();
  const dirty = (Object.keys(initial) as (keyof Values)[]).some((k) => values[k] !== initial[k]);

  const set = (key: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = {
      ...checkLastService(values.lastDate, values.lastKm, mileageKm),
      ...checkNextService(values.lastDate, values.lastKm, values.nextDate, values.nextKm),
    };
    setErrors(found);
    if (Object.keys(found).length) return;
    await action.run(async () => {
      await onSave({
        last: { date: values.lastDate as IsoDate, km: Number(values.lastKm) },
        next: { date: values.nextDate as IsoDate, km: Number(values.nextKm) },
      });
      onClose();
    });
  };

  const err = (key: keyof ServiceErrors) => (errors[key] ? t(errors[key]!) : undefined);
  const year = new Date().getFullYear();

  return (
    <FormDialog
      open
      title={t("Edit schedule")}
      description={t(PARTS[item.part].label)}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Save changes")}
      withCancel
      submitting={action.pending}
      formError={action.error && t(action.error)}
      dirty={dirty}
    >
      <Stack gap="16px">
        <DateField label={t("Last service date")} value={values.lastDate} fromYear={SERVICE_YEARS.from} toYear={year} onChange={(v) => set("lastDate", v)} error={err("lastDate")} />
        <TextField
          variant="white"
          icon={<GaugeIcon size={24} />}
          label={t("Last service mileage (km)")}
          inputMode="numeric"
          suffix="km"
          value={values.lastKm}
          onChange={(v) => set("lastKm", digitsOnly(v, 7))}
          error={err("lastKm")}
        />
        <DateField label={t("Next service date")} value={values.nextDate} fromYear={SERVICE_YEARS.from} toYear={SERVICE_YEARS.to} onChange={(v) => set("nextDate", v)} error={err("nextDate")} />
        <TextField
          variant="white"
          icon={<GaugeIcon size={24} />}
          label={t("Next service mileage (km)")}
          inputMode="numeric"
          suffix="km"
          value={values.nextKm}
          onChange={(v) => set("nextKm", digitsOnly(v, 7))}
          error={err("nextKm")}
        />
      </Stack>
    </FormDialog>
  );
}
