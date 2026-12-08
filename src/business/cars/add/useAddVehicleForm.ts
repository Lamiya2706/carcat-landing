import { useEffect, useState, type FormEvent } from "react";
import { useT } from "../../i18n/LocaleContext";
import type { Vehicle } from "../types";
import { catalogService, vehicleService } from "../vehicleService";
import { EMPTY_VALUES, needsEngineSize, validate, type AddVehicleValues, type FieldErrors, type FieldName } from "./validation";

/** Form state, catalogue loading and submit for the Add vehicle page. */
export function useAddVehicleForm() {
  const t = useT();
  const [values, setValues] = useState<AddVehicleValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [added, setAdded] = useState<Vehicle | null>(null);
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

  /** Sets one field and clears its error. Changing the make clears the model; VIN type change re-checks nothing. */
  const set = <K extends keyof AddVehicleValues>(key: K, value: AddVehicleValues[K]) => {
    setValues((v) => ({ ...v, [key]: value, ...(key === "make" && value !== v.make ? { model: "" } : {}) }));
    if (key !== "vinType") setErrors((e) => ({ ...e, [key as FieldName]: undefined }));
    setFormError("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusField(Object.keys(found)[0] as FieldName);
      return;
    }
    setSubmitting(true);
    try {
      const result = await vehicleService.addVehicle({
        vin: values.vin,
        vinType: values.vinType,
        make: values.make,
        model: values.model,
        plate: values.plate,
        fuel: values.fuel as Exclude<AddVehicleValues["fuel"], "">,
        mileageKm: Number(values.mileage),
        engineLitres: needsEngineSize(values.fuel) ? Math.round(Number(values.engineCc) / 100) / 10 : undefined,
        year: Number(values.year),
        color: values.color,
        bodyType: values.bodyType,
      });
      if (result.ok) setAdded(result.vehicle);
      else if (result.field && result.field in EMPTY_VALUES) setErrors({ [result.field]: result.error });
      else setFormError(result.error);
    } catch {
      setFormError(t("Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setValues(EMPTY_VALUES);
    setErrors({});
    setFormError("");
    setAdded(null);
    focusField("vin");
  };

  return { values, set, errors, formError, submitting, submit, added, reset, makes, models, modelsLoading };
}

/** Field ids are "add-<name>", so the first invalid field can be focused after submit. */
export const fieldId = (name: FieldName) => `add-${name}`;

function focusField(name: FieldName) {
  requestAnimationFrame(() => document.getElementById(fieldId(name))?.focus());
}

export type AddVehicleForm = ReturnType<typeof useAddVehicleForm>;
