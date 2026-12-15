import { useController } from "react-hook-form";
import { SelectField } from "../../components/SelectField";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/LocaleContext";
import { colorOptions, itemOptions, toOptions } from "../options";
import { digitsOnly, normalizePlate, normalizeVin, type FieldName } from "./schema";
import type { VehicleForm } from "./useVehicleForm";

type Props = {
  vehicle: VehicleForm;
  name: FieldName;
  /** Inside a dialog, lists open in place instead of in a portal, so the dialog keeps focus. */
  inDialog?: boolean;
  /** Shown but not editable (e.g. the VIN of a car that already exists). */
  disabled?: boolean;
  /**
   * In-place editing: the field takes focus (a list opens) at once; `onCommit` runs on Enter or blur
   * (on a pick for lists), `onCancel` on Esc (a list closed without a pick).
   */
  inline?: { onCommit: () => void; onCancel: () => void };
};

/** One vehicle field (input or list) bound to the form, with its label, formatting and error, for any layout. */
export function VehicleField({ vehicle, name, inDialog, disabled, inline }: Props) {
  const t = useT();
  const { form } = vehicle;
  const { field, fieldState } = useController({ control: form.control, name });
  const id = vehicle.fieldId(name);
  const error = fieldState.error?.message ? t(fieldState.error.message) : undefined;
  const common = { id, ref: field.ref, value: field.value, error, disabled };
  const select = {
    ...common,
    portalled: !inDialog,
    defaultOpen: Boolean(inline),
    onChange: (v: string) => {
      field.onChange(v);
      inline?.onCommit();
    },
    // a pick has already saved; closing the list just ends the editing
    onClose: () => inline?.onCancel(),
  };
  const inlineText = inline && {
    autoFocus: true,
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") e.currentTarget.blur();
      if (e.key === "Escape") {
        form.resetField(name);
        inline.onCancel();
      }
    },
  };
  const blur = () => {
    field.onBlur();
    inline?.onCommit();
  };
  const { catalog } = vehicle;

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
          disabled={disabled || !vehicle.make}
          emptyText={vehicle.modelsLoading ? t("Loading…") : t("Choose the make first")}
        />
      );
    case "plate":
      return (
        <TextField {...common} variant="white" label={t("Plate number")} placeholder="99-AA-999" autoComplete="off" onBlur={field.onBlur} onChange={(v) => field.onChange(normalizePlate(v))} />
      );
    case "engineType":
      return <SelectField {...select} label={t("Engine type")} options={itemOptions(catalog.engineTypes)} />;
    case "mileage":
      return (
        <TextField {...common} {...inlineText} variant="white" label={t("Mileage (km)")} inputMode="numeric" suffix="km" onBlur={blur} onChange={(v) => field.onChange(digitsOnly(v, 7))} />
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
          {...inlineText}
          onBlur={blur}
          onChange={(v) => field.onChange(digitsOnly(v, 5))}
        />
      );
    case "year":
      return <SelectField {...select} label={t("Year")} options={toOptions(catalog.years)} />;
    case "color":
      return <SelectField {...select} label={t("Color")} options={colorOptions(catalog.colors)} />;
    case "bodyType":
      return <SelectField {...select} label={t("Body type")} options={toOptions(catalog.bodyTypes)} />;
  }
}
