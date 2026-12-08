import { useState, type FormEvent } from "react";
import { useT } from "../../i18n/LocaleContext";
import { useVehicleFields } from "../form/useVehicleFields";
import { EMPTY_VALUES, formFieldFor, toNewVehicle } from "../form/validation";
import type { Vehicle } from "../types";
import { vehicleService } from "../vehicleService";

/** Add vehicle page: the shared vehicle fields, submit, and the car that was just added. */
export function useAddVehicleForm() {
  const t = useT();
  const fields = useVehicleFields(EMPTY_VALUES, "add");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [added, setAdded] = useState<Vehicle | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError("");
    if (!fields.validateAll()) return;
    setSubmitting(true);
    try {
      const result = await vehicleService.addVehicle(toNewVehicle(fields.values));
      if (result.ok) return setAdded(result.vehicle);
      const field = formFieldFor(result.field);
      if (field) fields.setFieldError(field, result.error);
      else setFormError(result.error);
    } catch {
      setFormError(t("Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    fields.reset(EMPTY_VALUES);
    setFormError("");
    setAdded(null);
    fields.focus("vin");
  };

  return { fields, formError, submitting, submit, added, reset };
}
