import { useEffect, useState } from "react";
import { useWatch } from "react-hook-form";
import { findByName, matchLabel } from "../options";
import { EMPTY_VALUES, formFieldFor, SPECIAL_VIN, STANDARD_VIN, type VehicleFormValues } from "../form/schema";
import { useVehicleForm, type VehicleForm } from "../form/useVehicleForm";
import { requestPhotoFor, useAddVehicle, useVinCheck } from "../queries";
import type { Vehicle, VinDetails } from "../types";

/** Puts what the VIN check found into the fields the person has not filled in yet. */
function fillFromVin(vehicle: VehicleForm, details: VinDetails) {
  const { form, catalog } = vehicle;
  const fill = (name: keyof VehicleFormValues, value: string | undefined) => {
    if (value && !form.getValues(name)) form.setValue(name, value, { shouldDirty: true, shouldValidate: form.formState.isSubmitted });
  };
  fill("make", details.make);
  fill("model", details.model);
  fill("year", details.year ? String(details.year) : undefined);
  fill("bodyType", matchLabel(catalog.bodyTypes, details.bodyType));
  fill("engineType", findByName(catalog.engineTypes, details.engineType)?.id.toString());
  fill("engineCc", details.engineCc ? String(details.engineCc) : undefined);
  // a car already in CarCat's database also brings its plate, mileage and colour (Tale, 2026-12-17)
  fill("plate", details.plate);
  fill("mileage", details.mileageKm ? String(details.mileageKm) : undefined);
  fill("color", details.colorId ? String(details.colorId) : undefined);
  form.setValue("vinProvidedFields", details.vinProvidedFields);
}

/** Add vehicle page: the shared vehicle form, the VIN check, the add request, and the car that was just added. */
export function useAddVehicleForm() {
  const vehicle = useVehicleForm(EMPTY_VALUES, "add");
  const { form } = vehicle;
  const addVehicle = useAddVehicle();
  const [formError, setFormError] = useState("");
  const [added, setAdded] = useState<Vehicle | null>(null);

  // look the VIN up as soon as it is complete
  const vin = useWatch({ control: form.control, name: "vin" });
  const vinComplete = (vehicle.vinType === "standard" ? STANDARD_VIN : SPECIAL_VIN).test(vin);
  const vinCheck = useVinCheck(vin, vinComplete);
  const result = vinComplete ? vinCheck.data : undefined;

  useEffect(() => {
    if (!result) return;
    if (result.ok) {
      if (form.getFieldState("vin").error?.type === "server") form.clearErrors("vin");
      fillFromVin(vehicle, result.details);
    } else {
      form.setError("vin", { type: "server", message: result.error });
    }
    // run once per answer; vehicle changes every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const submit = form.handleSubmit(async (input) => {
    setFormError("");
    if (result && !result.ok) return form.setError("vin", { type: "server", message: result.error }, { shouldFocus: true });
    try {
      const saved = await addVehicle.mutateAsync(input);
      if (saved.ok) {
        // the AI photo is made in the background; the car's card shows the waiting animation meanwhile
        requestPhotoFor(saved.vehicle.id);
        return setAdded(saved.vehicle);
      }
      const field = formFieldFor(saved.field);
      if (field) form.setError(field, { message: saved.error }, { shouldFocus: true });
      else setFormError(saved.error);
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

  return {
    vehicle,
    formError,
    submitting: form.formState.isSubmitting,
    submit,
    added,
    reset,
    /** A complete VIN has been entered; until then the other fields stay disabled. */
    vinComplete,
    /** The VIN is being looked up. */
    checkingVin: vinComplete && vinCheck.isFetching,
    /** The VIN check filled in some fields. */
    filledFromVin: Boolean(result?.ok && result.details.vinProvidedFields.length),
  };
}
