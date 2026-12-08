import { useController } from "react-hook-form";
import { SelectField } from "../../components/SelectField";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/LocaleContext";
import { bodyOptions, colorOptions, fuelOptions, modelYears, toOptions } from "../options";
import { digitsOnly, needsEngineSize, normalizePlate, normalizeVin, type FieldName } from "./schema";
import type { VehicleForm } from "./useVehicleForm";

const YEARS = toOptions(modelYears());

type Props = {
  vehicle: VehicleForm;
  name: FieldName;
  /** Inside a dialog, lists open in place instead of in a portal, so the dialog keeps focus. */
  inDialog?: boolean;
};

/** One vehicle field (input or list) bound to the form, with its label, formatting and error, for any layout. */
export function VehicleField({ vehicle, name, inDialog }: Props) {
  const t = useT();
  const { form } = vehicle;
  const { field, fieldState } = useController({ control: form.control, name });
  const id = vehicle.fieldId(name);
  const error = fieldState.error?.message ? t(fieldState.error.message) : undefined;
  const common = { id, ref: field.ref, value: field.value, error };
  const select = { ...common, portalled: !inDialog, onChange: field.onChange };

  switch (name) {
    case "vin": {
      const example = vehicle.vinType === "standard" ? "1HGCM82633A004352" : "V46W-0102345";
      return (
        <TextField
          {...common}
          variant="white"
          label={t("VIN number")}
          placeholder={`${t("e.g.")} ${example}`}
          autoComplete="off"
          spellCheck={false}
          onBlur={field.onBlur}
          onChange={(v) => field.onChange(normalizeVin(v))}
        />
      );
    }
    case "make":
      return (
        <SelectField
          {...select}
          label={t("Make")}
          searchable
          options={toOptions(vehicle.makes)}
          onChange={(v) => {
            if (v !== field.value) form.setValue("model", "");
            field.onChange(v);
          }}
        />
      );
    case "model":
      return (
        <SelectField
          {...select}
          label={t("Model")}
          searchable
          options={toOptions(vehicle.models)}
          disabled={!vehicle.make}
          emptyText={vehicle.modelsLoading ? t("Loading…") : t("Choose the make first")}
        />
      );
    case "plate":
      return (
        <TextField {...common} variant="white" label={t("Plate number")} placeholder="99-AA-999" autoComplete="off" onBlur={field.onBlur} onChange={(v) => field.onChange(normalizePlate(v))} />
      );
    case "fuel":
      return (
        <SelectField
          {...select}
          label={t("Engine type")}
          options={fuelOptions(t)}
          onChange={(v) => {
            field.onChange(v);
            vehicle.recheck("engineCc");
          }}
        />
      );
    case "mileage":
      return (
        <TextField {...common} variant="white" label={t("Mileage (km)")} inputMode="numeric" suffix="km" onBlur={field.onBlur} onChange={(v) => field.onChange(digitsOnly(v, 7))} />
      );
    case "engineCc":
      return (
        <TextField
          {...common}
          variant="white"
          label={t("Engine size (cm³)")}
          inputMode="numeric"
          suffix="cm³"
          placeholder="1548"
          disabled={!needsEngineSize(vehicle.fuel)}
          onBlur={field.onBlur}
          onChange={(v) => field.onChange(digitsOnly(v, 5))}
        />
      );
    case "year":
      return <SelectField {...select} label={t("Year")} options={YEARS} />;
    case "color":
      return <SelectField {...select} label={t("Color")} options={colorOptions(t)} />;
    case "bodyType":
      return <SelectField {...select} label={t("Body type")} options={bodyOptions(t)} />;
  }
}
