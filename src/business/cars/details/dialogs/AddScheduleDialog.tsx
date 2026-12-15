import { Checkbox, Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useController, useForm, type Control } from "react-hook-form";
import { DateField } from "../../../components/DateField";
import { FormDialog } from "../../../components/FormDialog";
import { GaugeIcon } from "../../../components/icons";
import { TextField } from "../../../components/TextField";
import { useLocaleContext, useT } from "../../../i18n/LocaleContext";
import { digitsOnly } from "../../form/schema";
import { itemName, type NewSchedule, type ScheduleItem } from "../../schedule/types";
import { apiErrorMessage } from "../../../api/errorMessage";
import { addScheduleSchema, SERVICE_YEARS } from "./schemas";

type Props = { item: ScheduleItem; mileageKm: number; onClose: () => void; onSave: (input: NewSchedule) => Promise<unknown> };

type Values = { lastDate: string; lastKm: string; never: boolean };
const EMPTY: Values = { lastDate: "", lastKm: "", never: false };

/** "Add schedule": when the item was last serviced, or "Never serviced". The next service follows from its interval. */
export function AddScheduleDialog({ item, mileageKm, onClose, onSave }: Props) {
  const { t, lang } = useLocaleContext();
  const schema = useMemo(() => addScheduleSchema(mileageKm), [mileageKm]);
  const form = useForm<Values, unknown, NewSchedule>({ resolver: zodResolver(schema), defaultValues: EMPTY, reValidateMode: "onChange" });
  const never = form.watch("never");

  const submit = form.handleSubmit(async (input) => {
    try {
      await onSave(input);
      onClose();
    } catch (error) {
      form.setError("root", { message: apiErrorMessage(error) });
    }
  });

  return (
    <FormDialog
      open
      title={t("Add schedule")}
      description={itemName(item, lang)}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Add")}
      submitting={form.formState.isSubmitting}
      formError={form.formState.errors.root?.message && t(form.formState.errors.root.message)}
      dirty={form.formState.isDirty}
    >
      <Stack gap="16px">
        <LastServiceFields control={form.control} disabled={never} />
        <NeverServiced control={form.control} />
      </Stack>
    </FormDialog>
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
