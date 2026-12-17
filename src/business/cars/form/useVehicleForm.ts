import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { normalize } from "../options";
import { useMakes, useModels, useVehicleCatalog } from "../queries";
import type { NewVehicle } from "../types";
import { vehicleFormSchema, type VehicleFormValues } from "./schema";

/**
 * react-hook-form state for the vehicle fields shared by Add vehicle and Update details, validated by
 * vehicleFormSchema (all errors at once on submit, then live as the person fixes them), plus the
 * catalogue lists. `idPrefix` keeps field ids unique per form.
 */
export function useVehicleForm(defaultValues: VehicleFormValues, idPrefix: string) {
  const form = useForm<VehicleFormValues, unknown, NewVehicle>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const make = useWatch({ control: form.control, name: "make" });
  const vinType = useWatch({ control: form.control, name: "vinType" });
  const makes = useMakes();
  const models = useModels(make);
  const catalog = useVehicleCatalog();

  // a make or model written differently from the list (VIN check, older cars: "İnsight" vs "Insight")
  // is swapped for the list's own spelling, so the select shows it
  useCanonical(form, "make", makes.data);
  useCanonical(form, "model", models.data);

  return {
    form,
    make,
    vinType,
    /** Engine types, colours, body types and years. */
    catalog,
    /** Re-checks fields whose rules depend on another one, once the form has been submitted. */
    recheck: (name: keyof VehicleFormValues) => form.formState.isSubmitted && form.trigger(name),
    fieldId: (name: keyof VehicleFormValues) => `${idPrefix}-${name}`,
    makes: makes.data ?? [],
    models: models.data ?? [],
    modelsLoading: models.isFetching,
  };
}

function useCanonical(form: ReturnType<typeof useForm<VehicleFormValues, unknown, NewVehicle>>, name: "make" | "model", list: string[] | undefined) {
  const value = useWatch({ control: form.control, name });
  useEffect(() => {
    if (!value || !list?.length || list.includes(value)) return;
    // same name only: a model shouldn't turn into another one that merely starts the same way
    const match = list.find((l) => normalize(l) === normalize(value));
    if (match && match !== value) form.setValue(name, match, { shouldDirty: form.getFieldState(name).isDirty });
  }, [form, name, value, list]);
}

export type VehicleForm = ReturnType<typeof useVehicleForm>;
