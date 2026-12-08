import { useEffect, useMemo, useState } from "react";
import { catalogService } from "../vehicleService";
import { validate, type FieldErrors, type FieldName, type VehicleFormValues } from "./validation";

/**
 * State of the vehicle fields shared by Add vehicle and Update details: values, errors,
 * the make/model catalogue and focusing the first invalid field. `idPrefix` keeps field ids unique per form.
 */
export function useVehicleFields(initial: VehicleFormValues, idPrefix: string) {
  const [values, setValues] = useState<VehicleFormValues>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);

  useEffect(() => {
    catalogService.listMakes().then(setMakes).catch(() => setMakes([]));
  }, []);

  // models depend on the make
  useEffect(() => {
    if (!values.make) return setModels([]);
    let active = true;
    setModelsLoading(true);
    catalogService
      .listModels(values.make)
      .then((list) => active && setModels(list))
      .catch(() => active && setModels([]))
      .finally(() => active && setModelsLoading(false));
    return () => {
      active = false;
    };
  }, [values.make]);

  /** Sets one field and clears its error. Changing the make clears the model. */
  const set = <K extends keyof VehicleFormValues>(key: K, value: VehicleFormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value, ...(key === "make" && value !== v.make ? { model: "" } : {}) }));
    if (key !== "vinType") setErrors((e) => ({ ...e, [key as FieldName]: undefined }));
  };

  const fieldId = (name: FieldName) => `${idPrefix}-${name}`;
  const focus = (name: FieldName) => requestAnimationFrame(() => document.getElementById(fieldId(name))?.focus());

  /** Shows every error; focuses the first invalid field. True when the form can be sent. */
  const validateAll = () => {
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0] as FieldName | undefined;
    if (first) focus(first);
    return !first;
  };

  /** Puts an error from the server on its field. */
  const setFieldError = (name: FieldName, message: string) => {
    setErrors((e) => ({ ...e, [name]: message }));
    focus(name);
  };

  const reset = (next: VehicleFormValues = initial) => {
    setValues(next);
    setErrors({});
  };

  const dirty = useMemo(() => (Object.keys(initial) as (keyof VehicleFormValues)[]).some((k) => values[k] !== initial[k]), [values, initial]);

  return { values, set, errors, validateAll, setFieldError, reset, dirty, fieldId, focus, makes, models, modelsLoading };
}

export type VehicleFields = ReturnType<typeof useVehicleFields>;
