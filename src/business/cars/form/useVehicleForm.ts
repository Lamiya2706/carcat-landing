import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useMakes, useModels } from "../queries";
import type { NewVehicle } from "../types";
import { vehicleFormSchema, type VehicleFormValues } from "./schema";

/**
 * react-hook-form state for the vehicle fields shared by Add vehicle and Update details, validated by
 * vehicleFormSchema (all errors at once on submit, then live as the person fixes them), plus the
 * make/model catalogue. `idPrefix` keeps field ids unique per form.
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
  const fuel = useWatch({ control: form.control, name: "fuel" });
  const makes = useMakes();
  const models = useModels(make);

  return {
    form,
    make,
    vinType,
    fuel,
    /** Re-checks fields whose rules depend on another one, once the form has been submitted. */
    recheck: (name: keyof VehicleFormValues) => form.formState.isSubmitted && form.trigger(name),
    fieldId: (name: keyof VehicleFormValues) => `${idPrefix}-${name}`,
    makes: makes.data ?? [],
    models: models.data ?? [],
    modelsLoading: models.isFetching,
  };
}

export type VehicleForm = ReturnType<typeof useVehicleForm>;
