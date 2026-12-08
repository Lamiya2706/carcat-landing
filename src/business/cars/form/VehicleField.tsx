import { SelectField } from "../../components/SelectField";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/LocaleContext";
import { bodyOptions, colorOptions, fuelOptions, modelYears, toOptions } from "../options";
import type { FuelType } from "../types";
import type { VehicleFields } from "./useVehicleFields";
import { digitsOnly, needsEngineSize, normalizePlate, normalizeVin, type FieldName } from "./validation";

const YEARS = toOptions(modelYears());

type Props = {
  fields: VehicleFields;
  name: FieldName;
  /** Inside a dialog, lists open in place instead of in a portal, so the dialog keeps focus. */
  inDialog?: boolean;
};

/** One vehicle field (input or list) with its label, formatting and error, for any layout. */
export function VehicleField({ fields, name, inDialog }: Props) {
  const t = useT();
  const { values, set, errors, fieldId } = fields;
  const id = fieldId(name);
  const error = errors[name] ? t(errors[name]!) : undefined;
  const portalled = !inDialog;

  switch (name) {
    case "vin": {
      const example = values.vinType === "standard" ? "1HGCM82633A004352" : "V46W-0102345";
      return (
        <TextField
          id={id}
          variant="white"
          label={t("VIN number")}
          placeholder={`${t("e.g.")} ${example}`}
          autoComplete="off"
          spellCheck={false}
          value={values.vin}
          onChange={(v) => set("vin", normalizeVin(v))}
          error={error}
        />
      );
    }
    case "make":
      return (
        <SelectField id={id} label={t("Make")} searchable portalled={portalled} options={toOptions(fields.makes)} value={values.make} onChange={(v) => set("make", v)} error={error} />
      );
    case "model":
      return (
        <SelectField
          id={id}
          label={t("Model")}
          searchable
          portalled={portalled}
          options={toOptions(fields.models)}
          value={values.model}
          onChange={(v) => set("model", v)}
          disabled={!values.make}
          emptyText={fields.modelsLoading ? t("Loading…") : t("Choose the make first")}
          error={error}
        />
      );
    case "plate":
      return (
        <TextField
          id={id}
          variant="white"
          label={t("Plate number")}
          placeholder="99-AA-999"
          autoComplete="off"
          value={values.plate}
          onChange={(v) => set("plate", normalizePlate(v))}
          error={error}
        />
      );
    case "fuel":
      return (
        <SelectField id={id} label={t("Engine type")} portalled={portalled} options={fuelOptions(t)} value={values.fuel} onChange={(v) => set("fuel", v as FuelType)} error={error} />
      );
    case "mileage":
      return (
        <TextField
          id={id}
          variant="white"
          label={t("Mileage (km)")}
          inputMode="numeric"
          suffix="km"
          value={values.mileage}
          onChange={(v) => set("mileage", digitsOnly(v, 7))}
          error={error}
        />
      );
    case "engineCc":
      return (
        <TextField
          id={id}
          variant="white"
          label={t("Engine size (cm³)")}
          inputMode="numeric"
          suffix="cm³"
          placeholder="1548"
          disabled={!needsEngineSize(values.fuel)}
          value={values.engineCc}
          onChange={(v) => set("engineCc", digitsOnly(v, 5))}
          error={error}
        />
      );
    case "year":
      return <SelectField id={id} label={t("Year")} portalled={portalled} options={YEARS} value={values.year} onChange={(v) => set("year", v)} error={error} />;
    case "color":
      return <SelectField id={id} label={t("Color")} portalled={portalled} options={colorOptions(t)} value={values.color} onChange={(v) => set("color", v)} error={error} />;
    case "bodyType":
      return (
        <SelectField id={id} label={t("Body type")} portalled={portalled} options={bodyOptions(t)} value={values.bodyType} onChange={(v) => set("bodyType", v)} error={error} />
      );
  }
}
