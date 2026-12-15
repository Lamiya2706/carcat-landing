import { chakra, Grid, Stack, Text } from "@chakra-ui/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { apiErrorMessage } from "../../api/errorMessage";
import { PencilIcon } from "../../components/icons";
import { toaster } from "../../components/toaster";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { formatLitres, formatMileage } from "../format";
import { digitsOnly, type FieldName, valuesFromVehicle } from "../form/schema";
import { useVehicleForm, type VehicleForm } from "../form/useVehicleForm";
import { colorOptions, itemOptions, toOptions } from "../options";
import type { NewVehicle, SaveVehicleResult, Vehicle } from "../types";

type Props = {
  vehicle: Vehicle;
  onSave: (changes: NewVehicle) => Promise<SaveVehicleResult>;
  /** Mileage has its own pop-up (the gauge). */
  onEditMileage: () => void;
};

type Fact = { name: FieldName; label: string; value: string };

/**
 * The key facts under the car (mileage, engine, year, body, colour). A click turns a fact into its field;
 * it saves on Enter or blur (on a pick for lists) and Esc leaves it as it was. Mileage opens its pop-up.
 */
export function EditableFacts({ vehicle: v, onSave, onEditMileage }: Props) {
  const { t, lang } = useLocaleContext();
  const initial = useMemo(() => valuesFromVehicle(v), [v]);
  const form = useVehicleForm(initial, "fact");
  const [editing, setEditing] = useState<FieldName | null>(null);

  // after a save (or another change) the car comes back: start from it
  useEffect(() => form.form.reset(initial), [form.form, initial]);

  const commit = form.form.handleSubmit(
    async (changes) => {
      setEditing(null);
      // (formState.isDirty is only tracked when read while rendering, so compare the values)
      const values = form.form.getValues();
      const changed = (Object.keys(initial) as (keyof typeof initial)[]).some((k) => values[k] !== initial[k]);
      if (!changed) return;
      try {
        const result = await onSave(changes);
        if (result.ok) toaster.create({ title: t("Saved"), type: "success" });
        else {
          form.form.reset(initial);
          toaster.create({ title: t(result.error), type: "error" });
        }
      } catch (error) {
        form.form.reset(initial);
        toaster.create({ title: t(apiErrorMessage(error)), type: "error" });
      }
    },
    // another field of this car is invalid (e.g. an old plate): say so and leave the car as it was
    (errors) => {
      const first = Object.values(errors)[0]?.message;
      setEditing(null);
      form.form.reset(initial);
      if (first) toaster.create({ title: t(String(first)), type: "error" });
    },
  );

  const facts: Fact[] = [
    { name: "mileage", label: t("Current mileage"), value: formatMileage(v.mileageKm, lang) },
    { name: "engineType", label: t("Engine type"), value: v.engineType ? t(v.engineType) : "—" },
    { name: "engineCc", label: t("Engine capacity"), value: formatLitres(v.engineCc) },
    { name: "year", label: t("Year"), value: v.year ? String(v.year) : "—" },
    { name: "bodyType", label: t("Body type"), value: v.bodyType ? t(v.bodyType) : "—" },
    { name: "color", label: t("Color"), value: v.color ? t(v.color) : "—" },
  ];

  return (
    <Grid as="dl" templateColumns={{ base: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", lg: "repeat(6, 1fr)" }} gap="16px" mt="24px" pt="24px" borderTopWidth="1px" borderColor="border.secondary">
      {facts.map((f) =>
        editing === f.name ? (
          <Stack key={f.name} gap="2px" minW={0} animation="fade-in .2s ease-out">
            <Text as="dt" textStyle="caption.regular" color="fg.label">
              {f.label}
            </Text>
            <Text as="dd" m={0}>
              <FactEditor form={form} name={f.name} label={f.label} onCommit={() => void commit()} onCancel={() => setEditing(null)} />
            </Text>
          </Stack>
        ) : (
          <Stack key={f.name} gap="2px" minW={0}>
            <Text as="dt" textStyle="caption.regular" color="fg.label">
              {f.label}
            </Text>
            <Text as="dd" m={0}>
              <chakra.button
                type="button"
                onClick={() => (f.name === "mileage" ? onEditMileage() : setEditing(f.name))}
                aria-label={`${t("Edit")}: ${f.label}, ${f.value}`}
                display="inline-flex"
                alignItems="center"
                gap="6px"
                maxW="full"
                mx="-6px"
                px="6px"
                py="2px"
                borderRadius="8px"
                textStyle="prM.regular"
                color="fg.primary"
                cursor="pointer"
                transition="background-color .15s"
                css={{ "& svg": { opacity: 0, transition: "opacity .15s" } }}
                _hover={{ bg: "surface.secondary", "& svg": { opacity: 1 } }}
                _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", "& svg": { opacity: 1 } }}
              >
                <Text as="span" truncate>
                  {f.value}
                </Text>
                <PencilIcon size={14} />
              </chakra.button>
            </Text>
          </Stack>
        ),
      )}
    </Grid>
  );
}

const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23121212' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

const compact = {
  w: "full",
  h: "32px",
  px: "8px",
  mx: "-8px",
  borderRadius: "8px",
  borderWidth: "1px",
  borderColor: "border.primary",
  bg: "surface.primary",
  textStyle: "prM.regular",
  color: "fg.primary",
  outline: "none",
  _focusVisible: { borderColor: "fg.primary" },
} as const;

type EditorProps = { form: VehicleForm; name: FieldName; label: string; onCommit: () => void; onCancel: () => void };

/**
 * The small in-place field of one fact, the size of the text it replaces: a list for engine, year, body and
 * colour (saves on a pick), a number for engine capacity in cm³ (saves on Enter or blur). Esc leaves it as it was.
 */
function FactEditor({ form, name, label, onCommit, onCancel }: EditorProps) {
  const { t } = useLocaleContext();
  const { catalog } = form;
  const ref = useRef<HTMLInputElement & HTMLSelectElement>(null);
  const value = String(form.form.getValues(name) ?? "");
  // once saved or cancelled, the blur that follows must do nothing
  const done = useRef(false);
  const finish = (save: boolean, next?: string) => {
    if (done.current) return;
    done.current = true;
    if (save && next !== undefined) {
      form.form.setValue(name, next);
      onCommit();
    } else {
      form.form.resetField(name);
      onCancel();
    }
  };

  // focus it at once, and open the list where the browser allows it
  useEffect(() => {
    const el = ref.current;
    el?.focus();
    if (el instanceof HTMLSelectElement) {
      try {
        el.showPicker?.();
      } catch {
        /* opening needs a click in some browsers: focus is enough */
      }
    }
  }, []);

  if (name === "engineCc") {
    return (
      <chakra.input
        ref={ref}
        {...compact}
        aria-label={`${label} (cm³)`}
        inputMode="numeric"
        defaultValue={value}
        placeholder="cm³"
        onChange={(e) => (e.currentTarget.value = digitsOnly(e.currentTarget.value, 5))}
        onKeyDown={(e) => {
          if (e.key === "Enter") finish(true, e.currentTarget.value);
          if (e.key === "Escape") finish(false);
        }}
        onBlur={(e) => finish(true, e.currentTarget.value)}
      />
    );
  }

  const options =
    name === "engineType" ? itemOptions(catalog.engineTypes) : name === "color" ? colorOptions(catalog.colors) : name === "year" ? toOptions(catalog.years) : toOptions(catalog.bodyTypes);
  return (
    <chakra.select
      ref={ref}
      {...compact}
      aria-label={label}
      defaultValue={value}
      cursor="pointer"
      appearance="none"
      pr="28px"
      bgImage={CHEVRON}
      bgRepeat="no-repeat"
      backgroundPosition="right 8px center"
      onKeyDown={(e) => e.key === "Escape" && finish(false)}
      onChange={(e) => finish(true, e.currentTarget.value)}
      onBlur={() => finish(false)}
    >
      {!value && <option value="">{t("Select an option")}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </chakra.select>
  );
}
