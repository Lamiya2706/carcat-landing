import { useState } from "react";
import { EMPTY_VALUES, formFieldFor } from "../form/schema";
import { useVehicleForm } from "../form/useVehicleForm";
import { useAddVehicle } from "../queries";
import type { Vehicle } from "../types";

/** Add vehicle page: the shared vehicle form, the add request, and the car that was just added. */
export function useAddVehicleForm() {
  const vehicle = useVehicleForm(EMPTY_VALUES, "add");
  const { form } = vehicle;
  const addVehicle = useAddVehicle();
  const [formError, setFormError] = useState("");
  const [added, setAdded] = useState<Vehicle | null>(null);

  const submit = form.handleSubmit(async (input) => {
    setFormError("");
    try {
      const result = await addVehicle.mutateAsync(input);
      if (result.ok) return setAdded(result.vehicle);
      const field = formFieldFor(result.field);
      if (field) form.setError(field, { message: result.error }, { shouldFocus: true });
      else setFormError(result.error);
    } catch {
      setFormError("Something went wrong. Please try again.");
    }
  });

  const reset = () => {
    form.reset(EMPTY_VALUES);
    setFormError("");
    setAdded(null);
    requestAnimationFrame(() => form.setFocus("vin"));
  };

  return { vehicle, formError, submitting: form.formState.isSubmitting, submit, added, reset };
}
