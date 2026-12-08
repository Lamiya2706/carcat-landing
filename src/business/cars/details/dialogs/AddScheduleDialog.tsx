import { Checkbox, Stack } from "@chakra-ui/react";
import { useState, type FormEvent } from "react";
import { DateField } from "../../../components/DateField";
import { FormDialog } from "../../../components/FormDialog";
import { GaugeIcon, GearboxIcon } from "../../../components/icons";
import { SelectField } from "../../../components/SelectField";
import { TextField } from "../../../components/TextField";
import { useT } from "../../../i18n/LocaleContext";
import type { IsoDate } from "../../../shared/dates";
import { useAsyncAction } from "../../../shared/useAsyncAction";
import { digitsOnly } from "../../form/validation";
import { PARTS, TRANSMISSION_TYPES } from "../../schedule/catalog";
import type { NewSchedule, SchedulePart, TransmissionType } from "../../schedule/types";
import { checkLastService, SERVICE_YEARS, type ServiceErrors } from "./scheduleValidation";

type Props = { part: SchedulePart; mileageKm: number; onClose: () => void; onSave: (input: NewSchedule) => Promise<void> };

/** "Add schedule": when the item was last serviced, or "Never serviced". Transmission oil also asks for the gearbox. */
export function AddScheduleDialog({ part, mileageKm, onClose, onSave }: Props) {
  const t = useT();
  const needsTransmission = part === "transmissionOil";
  const [transmission, setTransmission] = useState<TransmissionType | "">("");
  const [date, setDate] = useState<IsoDate | "">("");
  const [km, setKm] = useState("");
  const [never, setNever] = useState(false);
  const [errors, setErrors] = useState<ServiceErrors>({});
  const action = useAsyncAction();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found: ServiceErrors = {
      ...(needsTransmission && !transmission ? { transmission: "This field is required." } : {}),
      ...(never ? {} : checkLastService(date, km, mileageKm)),
    };
    setErrors(found);
    if (Object.keys(found).length) return;
    await action.run(async () => {
      await onSave({
        last: never ? null : { date: date as IsoDate, km: Number(km) },
        transmissionType: needsTransmission ? (transmission as TransmissionType) : undefined,
      });
      onClose();
    });
  };

  const err = (key: keyof ServiceErrors) => (errors[key] ? t(errors[key]!) : undefined);

  return (
    <FormDialog
      open
      title={t("Add schedule")}
      description={t(PARTS[part].label)}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Add")}
      submitting={action.pending}
      formError={action.error && t(action.error)}
      dirty={Boolean(transmission || date || km || never)}
    >
      <Stack gap="16px">
        {needsTransmission && (
          <SelectField
            label={t("Transmission type")}
            icon={<GearboxIcon size={24} />}
            portalled={false}
            options={TRANSMISSION_TYPES.map((o) => ({ value: o.value, label: t(o.label) }))}
            value={transmission}
            onChange={(v) => {
              setTransmission(v as TransmissionType);
              setErrors((e) => ({ ...e, transmission: undefined }));
            }}
            error={err("transmission")}
          />
        )}
        <DateField
          label={t("Last service date")}
          value={date}
          fromYear={SERVICE_YEARS.from}
          toYear={new Date().getFullYear()}
          disabled={never}
          onChange={(v) => {
            setDate(v);
            setErrors((e) => ({ ...e, lastDate: undefined }));
          }}
          error={never ? undefined : err("lastDate")}
        />
        <TextField
          variant="white"
          icon={<GaugeIcon size={24} />}
          label={t("Last service mileage (km)")}
          inputMode="numeric"
          suffix="km"
          disabled={never}
          value={km}
          onChange={(v) => {
            setKm(digitsOnly(v, 7));
            setErrors((e) => ({ ...e, lastKm: undefined }));
          }}
          error={never ? undefined : err("lastKm")}
        />
        <Checkbox.Root checked={never} onCheckedChange={(e) => setNever(e.checked === true)} colorPalette="gray" gap="10px" alignSelf="flex-start">
          <Checkbox.HiddenInput />
          <Checkbox.Control borderRadius="6px" borderColor="border.primary" _checked={{ bg: "action.primary", borderColor: "action.primary" }} />
          <Checkbox.Label textStyle="prM.regular" color="fg.secondary">
            {t("Never serviced")}
          </Checkbox.Label>
        </Checkbox.Root>
      </Stack>
    </FormDialog>
  );
}
