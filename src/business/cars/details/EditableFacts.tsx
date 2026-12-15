import { chakra, Grid, Stack, Text } from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import { apiErrorMessage } from "../../api/errorMessage";
import { PencilIcon } from "../../components/icons";
import { toaster } from "../../components/toaster";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { formatLitres, formatMileage } from "../format";
import { type FieldName, valuesFromVehicle } from "../form/schema";
import { useVehicleForm } from "../form/useVehicleForm";
import { VehicleField } from "../form/VehicleField";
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
          <Stack key={f.name} gap="2px" minW={0} gridColumn={{ lg: "span 2" }} animation="fade-in .2s ease-out">
            <dt hidden>{f.label}</dt>
            <dd>
              <VehicleField vehicle={form} name={f.name} inline={{ onCommit: () => void commit(), onCancel: () => setEditing(null) }} />
            </dd>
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
